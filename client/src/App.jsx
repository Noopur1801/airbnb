import { useState } from 'react';
import AuthPanel from './components/AuthPanel';
import TripLobby from './components/TripLobby';
import WarRoom from './components/WarRoom';
import { setAuthToken } from './lib/api';
import './index.css';

export default function App() {
  const [auth, setAuth] = useState(null);
  const [activeRoom, setActiveRoom] = useState(null);

  function handleLogout() {
    setAuthToken(null);
    setAuth(null);
    setActiveRoom(null);
  }

  if (!auth) {
    return (
      <main className="container">
        <h1>AI Trip War Room</h1>
        <AuthPanel onAuth={setAuth} />
      </main>
    );
  }

  if (!activeRoom) {
    return (
      <main className="container">
        <header className="top-bar">
          <span>Signed in as {auth.email} ({auth.role})</span>
          <button onClick={handleLogout}>Logout</button>
        </header>
        <TripLobby
          onEnterRoom={(tripId, destination) => setActiveRoom({ tripId, destination })}
        />
      </main>
    );
  }

  return (
    <main className="container">
      <WarRoom
        auth={auth}
        tripId={activeRoom.tripId}
        destination={activeRoom.destination}
        onLeave={() => setActiveRoom(null)}
      />
    </main>
  );
}