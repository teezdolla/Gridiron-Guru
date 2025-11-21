import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

const AVATARS = ['👨🏻', '👨🏼', '👨🏽', '👨🏾', '👨🏿', '👩🏻', '👩🏼', '👩🏽', '👩🏾', '👩🏿', '🧔🏻‍♂️', '👱🏻‍♀️', '👴🏻', '👵🏻', '🤡', '👽', '🤖', '🎃', '👻', '🤠'];

export const Register = () => {
  const { register } = useApp();
  const navigate = useNavigate();
  
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [avatar, setAvatar] = useState(AVATARS[0]);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) {
        setError("Name and Email are required");
        return;
    }
    register(name, email, avatar);
    navigate('/');
  };

  return (
    <div className="w-full max-w-md bg-white p-8 rounded-xl shadow-xl border border-slate-200">
      <div className="mb-6">
        <Link to="/login" className="flex items-center text-slate-500 hover:text-slate-800 text-sm font-medium transition-colors">
            <ArrowLeft size={16} className="mr-1"/> Back to Login
        </Link>
      </div>

      <div className="text-center mb-8">
        <h1 className="text-3xl font-extrabold text-slate-900 mb-2">Create Profile</h1>
        <p className="text-slate-500">Join the pool and start picking winners.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {error && (
            <div className="bg-red-50 text-red-600 p-3 rounded text-sm font-bold text-center">
                {error}
            </div>
        )}

        <div>
            <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Display Name</label>
            <input 
                type="text" 
                className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none font-medium"
                placeholder="e.g. Touchdown Tony"
                value={name}
                onChange={(e) => setName(e.target.value)}
            />
        </div>

        <div>
            <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Email Address</label>
            <input 
                type="email" 
                className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none font-medium"
                placeholder="tony@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
            />
        </div>

        <div>
            <label className="block text-xs font-bold uppercase text-slate-500 mb-3">Choose Avatar</label>
            <div className="grid grid-cols-5 gap-2">
                {AVATARS.map(a => (
                    <button
                        key={a}
                        type="button"
                        onClick={() => setAvatar(a)}
                        className={`text-2xl p-2 rounded hover:bg-slate-100 transition-all ${avatar === a ? 'bg-blue-100 ring-2 ring-blue-500 scale-110' : ''}`}
                    >
                        {a}
                    </button>
                ))}
            </div>
        </div>

        <button 
            type="submit" 
            className="w-full py-3 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700 transition-colors shadow-lg"
        >
            Create Account & Enter
        </button>
      </form>
    </div>
  );
};