import React, { useState } from 'react';
import axios from 'axios';

const API = process.env.REACT_APP_API_BASE || 'http://localhost:5000';

export default function Login({ onLogin }) {
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [pw, setPw] = useState('');
  const [isLogin, setIsLogin] = useState(true);

  async function submit(e) {
    e.preventDefault();
    try {
      const url = isLogin ? '/api/auth/login' : '/api/auth/register';
      const res = await axios.post(API + url, isLogin ? { email, password: pw } : { name, email, password: pw });
      localStorage.setItem('token', res.data.token);
      onLogin(res.data.user);
    } catch (err) {
      alert(err.response?.data?.message || 'Error');
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
      <form onSubmit={submit} className="bg-white p-6 rounded shadow w-full max-w-md">
        <h2 className="text-xl font-semibold mb-4">{isLogin ? 'Login' : 'Register'}</h2>
        {!isLogin && (
          <input className="w-full mb-3 p-2 border rounded" placeholder="Name" value={name} onChange={e => setName(e.target.value)} />
        )}
        <input className="w-full mb-3 p-2 border rounded" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} />
        <input type="password" className="w-full mb-3 p-2 border rounded" placeholder="Password" value={pw} onChange={e => setPw(e.target.value)} />
        <button className="w-full bg-blue-600 text-white p-2 rounded">{isLogin ? 'Login' : 'Register'}</button>
        <div className="text-sm mt-3 text-center">
          <button type="button" onClick={() => setIsLogin(v => !v)} className="underline">
            {isLogin ? "Create account" : "Have an account? Login"}
          </button>
        </div>
      </form>
    </div>
  );
}
