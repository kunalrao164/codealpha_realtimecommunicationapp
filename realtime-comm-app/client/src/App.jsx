import React, { useState } from 'react';
import Login from './pages/Login';
import Room from './pages/Room';

export default function App() {
  const [user, setUser] = useState(null);

  if (!user) return <Login onLogin={setUser} />;
  return <Room user={user} />;
}
