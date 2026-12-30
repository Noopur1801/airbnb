socket.on('trip.chat.message', async ({ tripId, body }) => {
      if (!body || !String(body).trim()) return;
      const room = `trip:${tripId}`;
      const saved = await ChatMessage.create({
        tripId,
        userId: socket.user.sub,
        type: 'chat',
        body: String(body).trim().slice(0, 1000),
        ts: Date.now(),
      });

      roomNamespace.to(room).emit('trip.chat.message', {
        event: 'trip.chat.message',
        tripId,
        payload: {
          messageId: saved._id,
          userId: socket.user.sub,
          body: saved.body,
          tsSeconds: Math.floor(saved.ts / 1000),
        },
        ts: saved.ts,
      });
    });

    socket.on('trip.vote.open', async ({ tripId, itemId, candidateVenueIds = [], closesAt }) => {
      if (!['leader', 'admin'].includes(socket.user.role)) {
        return socket.emit('trip.error', { error: 'Only Leader or Admin can open a vote' });
      }
      const item = await ItineraryItem.findOneAndUpdate(
        { _id: itemId, tripId, lifecycleStage: { $ne: 'locked' } },
        { $set: { lifecycleStage: 'voting', votes: {} } },
        { new: true }
      ).lean();
      if (!item) return;

      roomNamespace.to(`trip:${tripId}`).emit('trip.vote.open', {
        event: 'trip.vote.open',
        tripId,
        payload: { itemId, candidateVenueIds, closesAt: closesAt || Date.now() + 60000 },
        ts: Date.now(),
      });
    });

    socket.on('trip.vote.cast', async ({ tripId, itemId, choiceVenueId }) => {
      const updated = await ItineraryItem.findOneAndUpdate(
        { _id: itemId, tripId, lifecycleStage: 'voting' },
        { $set: { [`votes.${socket.user.sub}`]: choiceVenueId } },
        { new: true }
      ).lean();
      if (!updated) return;

      roomNamespace.to(`trip:${tripId}`).emit('trip.vote.cast', {
        event: 'trip.vote.cast',
        tripId,
        payload: { itemId, userId: socket.user.sub, choiceVenueId },
        ts: Date.now(),
      });
    });