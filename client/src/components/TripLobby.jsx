import { useState } from 'react';
import { api } from '../lib/api';

export default function TripLobby({ onEnterRoom }) {
   const [destination, setDestination] = useState('Lisbon, Portugal');
   const [startDate, setStartDate] = useState('2026-11-10');
   const [endDate, setEndDate] = useState('2026-11-14');
   const [totalBudget, setTotalBudget] = useState(1200);
   const [joinTripId, setJoinTripId] = useState('');
   const [createdTrip, setCreatedTrip] = useState(null);

   async function handleCreate(e) {
      e.preventDefault();
      const { data } = await api.post('/trips', {
         destination,
         startDate,
         endDate,
         totalBudget: Number(totalBudget),
         maxParticipants: 8,
      });
      setCreatedTrip(data);
      onEnterRoom(data.tripId, destination);
   }

   return (
      <div className="lobby-grid">
         <form onSubmit={handleCreate} className="card">
            <h2>Create Trip Room</h2>
            <input value={destination} onChange={(e) => setDestination(e.target.value)} required />
            <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} required />
            <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} required />
            <input
               type="number"
               value={totalBudget}
               onChange={(e) => setTotalBudget(e.target.value)}
               required
            />
            <button type="submit">Create & Open War Room</button>
            {createdTrip && (
               <p>
                  Invite Code: <strong>{createdTrip.inviteCode}</strong> (ID: {createdTrip.tripId})
               </p>
            )}
         </form>

         <div className="card">
            <h2>Join Existing Room</h2>
            <input
               placeholder="Trip ID"
               value={joinTripId}
               onChange={(e) => setJoinTripId(e.target.value)}
            />
            <button
               type="button"
               disabled={!joinTripId.trim()}
               onClick={() => onEnterRoom(joinTripId.trim(), destination)}
            >
               Join Room
            </button>
         </div>
      </div>
   );
}