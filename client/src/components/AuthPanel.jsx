import { useState } from 'react';
import { api, setAuthToken } from '../lib/api';

export default function AuthPanel({ onAuth }) {
  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('planner');
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    try {
      const endpoint = mode === 'login' ? '/auth/login' : '/auth/register';
      const payload =
        mode === 'login'
          ? { email, password }
          : { email, displayName, password, role };
      const { data } = await api.post(endpoint, payload);
      setAuthToken(data.accessToken);
      onAuth(data);
    } catch (err) {
      setError(err.response?.data?.error || 'Authentication failed');
    }
  }

  return (
    <form onSubmit={handleSubmit} className="card">
      <h2>{mode === 'login' ? 'Sign In' : 'Create Account'}</h2>
      {mode === 'register' && (
        <>
          <input
            placeholder="Display Name"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            required
          />
          <select value={role} onChange={(e) => setRole(e.target.value)}>
            <option value="viewer">Viewer</option>
            <option value="planner">Planner</option>
            <option value="leader">Leader</option>
          </select>
        </>
      )}
      <input
        type="email"
        placeholder="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
      />
      <input
        type="password"
        placeholder="Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        required
      />
      {error && <p className="error">{error}</p>}
      <button type="submit">{mode === 'login' ? 'Login' : 'Register'}</button>
      <button
        type="button"
        onClick={() => setMode(mode === 'login' ? 'register' : 'login')}
      >
        Switch to {mode === 'login' ? 'Register' : 'Login'}
      </button>
    </form>
  );
}