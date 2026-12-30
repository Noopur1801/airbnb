const ItineraryItem = require('../models/ItineraryItem');
const ChatMessage = require('../models/ChatMessage');
const { authenticateSocket } = require('../middleware/auth');

function attachBoardGateway(io) {
  const roomNamespace = io.of('/trip');
  roomNamespace.use(authenticateSocket);

  roomNamespace.on('connection', (socket) => {
    socket.on('trip.join', async ({ tripId }) => {
      const room = `trip:${tripId}`;
      socket.join(room);
      const items = await ItineraryItem.find({ tripId }).lean();
      const messages = await ChatMessage.find({ tripId }).sort({ ts: -1 }).limit(50).lean();

      socket.emit('trip.state.sync', {
        event: 'trip.state.sync',
        tripId,
        payload: { items, messages: messages.reverse() },
        ts: Date.now(),
      });

      roomNamespace.to(room).emit('trip.presence.update', {
        event: 'trip.presence.update',
        tripId,
        payload: { participantId: socket.user.sub, action: 'joined' },
        ts: Date.now(),
      });
    });

    socket.on('trip.board.move', async ({ tripId, itemId, dayIndex, startTime, endTime, expectedVersion }) => {
      const room = `trip:${tripId}`;
      const updated = await ItineraryItem.findOneAndUpdate(
        { _id: itemId, tripId, positionVersion: expectedVersion, lifecycleStage: { $ne: 'locked' } },
        { $set: { dayIndex, startTime, endTime }, $inc: { positionVersion: 1 } },
        { new: true }
      ).lean();

      if (!updated) {
        const current = await ItineraryItem.findById(itemId).lean();
        socket.emit('trip.board.conflict', {
          event: 'trip.board.conflict',
          tripId,
          payload: { conflictType: 'versionMismatch', current },
          ts: Date.now(),
        });
        return;
      }

      roomNamespace.to(room).emit('trip.board.update', {
        event: 'trip.board.update',
        tripId,
        payload: {
          itemId: updated._id,
          dayIndex: updated.dayIndex,
          startTime: updated.startTime,
          endTime: updated.endTime,
          lifecycleStage: updated.lifecycleStage,
          positionVersion: updated.positionVersion,
        },
        ts: Date.now(),
      });
    });

    socket.on('trip.sync.ping', ({ tripId, clientSentAt }) => {
      socket.emit('trip.sync.pong', {
        event: 'trip.sync.pong',
        tripId,
        payload: { clientSentAt, serverReceivedAt: Date.now() },
        ts: Date.now(),
      });
    });
  });
}

module.exports = attachBoardGateway;