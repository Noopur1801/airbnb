import { useEffect, useState } from 'react';
import { api } from '../lib/api';
import { createTripSocket } from '../lib/socket';

export default function WarRoom({ auth, tripId, destination, onLeave }) {
   const [socket, setSocket] = useState(null);
   const [items, setItems] = useState([]);
   const [messages, setMessages] = useState([]);
   const [presenceCount, setPresenceCount] = useState(1);
   const [conflictBanner, setConflictBanner] = useState('');
   const [question, setQuestion] = useState('Suggest a dinner spot near our 5 PM tour under $25/person');
   const [budgetCeiling, setBudgetCeiling] = useState(25);
   const [dietaryTag, setDietaryTag] = useState('vegetarian');
   const [aiResult, setAiResult] = useState(null);
   const [driftMs, setDriftMs] = useState(null);

   useEffect(() => {
      const s = createTripSocket(auth.accessToken);
      setSocket(s);

      s.on('connect', () => {
         s.emit('trip.join', { tripId });
      });

      s.on('trip.state.sync', ({ payload }) => {
         setItems(payload.items || []);
         setMessages(payload.messages || []);
      });

      s.on('trip.presence.update', () => {
         setPresenceCount((c) => Math.max(1, c + 1));
      });

      s.on('trip.board.update', ({ payload, ts }) => {
         setDriftMs(Math.max(0, Date.now() - ts));
         setItems((prev) =>
            prev.map((item) =>
               item._id === payload.itemId
                  ? {
                     ...item,
                     dayIndex: payload.dayIndex,
                     startTime: payload.startTime,
                     endTime: payload.endTime,
                     lifecycleStage: payload.lifecycleStage,
                     positionVersion: payload.positionVersion,
                  }
                  : item
            )
         );
      });

      s.on('trip.board.conflict', ({ payload }) => {
         setConflictBanner(
            `Concurrent move rejected (${payload.conflictType}). Synced to server v${payload.current?.positionVersion ?? '?'}.`
         );
         if (payload.current) {
            setItems((prev) =>
               prev.map((it) => (it._id === payload.current._id ? payload.current : it))
            );
         }
      });

      return () => {
         s.disconnect();
      };
   }, [auth.accessToken, tripId]);

   function moveItem(item, nextDayIndex) {
      if (!socket) return;
      setConflictBanner('');
      socket.emit('trip.board.move', {
         tripId,
         itemId: item._id,
         dayIndex: nextDayIndex,
         startTime: item.startTime,
         endTime: item.endTime,
         expectedVersion: item.positionVersion,
      });
   }

   async function askConcierge(e) {
      e.preventDefault();
      const { data } = await api.post(`/trips/${tripId}/ai/ask`, {
         userId: auth.userId,
         question,
         budgetCeiling: Number(budgetCeiling),
         requiredDietaryTags: dietaryTag ? [dietaryTag] : [],
      });
      setAiResult(data);
   }

   const days = [0, 1, 2, 3, 4];

   return (
      <div className="war-room">
         <header className="war-header">
            <div>
               <h2>{destination}</h2>
               <span>
                  Room: {tripId} · Active: {presenceCount} · Sync drift: {driftMs ?? '—'} ms
               </span>
            </div>
            <button onClick={onLeave}>Leave Room</button>
         </header>

         {conflictBanner && <div className="banner">{conflictBanner}</div>}

         <section className="board-grid">
            {days.map((day) => (
               <div key={day} className="day-col">
                  <h3>Day {day + 1}</h3>
                  {items
                     .filter((it) => it.dayIndex === day)
                     .map((it) => (
                        <div key={it._id} className="item-card">
                           <div>
                              <strong>
                                 {it.startTime}–{it.endTime}
                              </strong>{' '}
                              <span>(v{it.positionVersion} · {it.lifecycleStage})</span>
                           </div>
                           <div className="item-actions">
                              <button
                                 disabled={day === 0 || it.lifecycleStage === 'locked'}
                                 onClick={() => moveItem(it, day - 1)}
                              >
                                 Prev Day
                              </button>
                              <button
                                 disabled={day === days.length - 1 || it.lifecycleStage === 'locked'}
                                 onClick={() => moveItem(it, day + 1)}
                              >
                                 Next Day
                              </button>
                           </div>
                        </div>
                     ))}
               </div>
            ))}
         </section>

         <section className="bottom-grid">
            <form onSubmit={askConcierge} className="card">
               <h3>AI Concierge</h3>
               <input value={question} onChange={(e) => setQuestion(e.target.value)} />
               <div className="row">
                  <input
                     type="number"
                     value={budgetCeiling}
                     onChange={(e) => setBudgetCeiling(e.target.value)}
                     placeholder="Max $/person"
                  />
                  <select value={dietaryTag} onChange={(e) => setDietaryTag(e.target.value)}>
                     <option value="">Any diet</option>
                     <option value="vegetarian">Vegetarian</option>
                     <option value="vegan">Vegan</option>
                     <option value="gluten-free">Gluten-Free</option>
                  </select>
                  <button type="submit">Ask</button>
               </div>
               {aiResult && (
                  <div className="ai-box">
                     <p>{aiResult.answer}</p>
                     <small>Sources: {(aiResult.sourceEvents || []).join(', ') || 'none'}</small>
                  </div>
               )}
            </form>

            <div className="card">
               <h3>Session Log ({messages.length})</h3>
               <ul>
                  {messages.map((m) => (
                     <li key={m._id || m.ts}>
                        <strong>[{m.type}]</strong> {m.body}
                     </li>
                  ))}
               </ul>
            </div>
         </section>
      </div>
   );
}