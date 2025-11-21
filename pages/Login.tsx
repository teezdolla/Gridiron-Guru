import React from 'react';
import { useApp } from '../context/AppContext';
import { Link } from 'react-router-dom';
import { UserPlus } from 'lucide-react';

export const Login = () => {
  const { login, users } = useApp();

  return (
    <div className="w-full max-w-md bg-white p-8 rounded-xl shadow-xl border border-slate-200">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-extrabold text-slate-900 mb-2">Welcome Back</h1>
        <p className="text-slate-500">Select your profile to continue to the pool.</p>
      </div>

      <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-2 custom-scrollbar">
        {users.map(user => (
          <button
            key={user.id}
            onClick={() => login(user.id)}
            className="w-full flex items-center p-4 bg-slate-50 hover:bg-blue-50 border border-slate-200 hover:border-blue-300 rounded-lg transition-all group"
          >
            <span className="text-3xl mr-4 bg-white p-2 rounded-full shadow-sm">{user.avatar}</span>
            <div className="text-left">
              <p className="font-bold text-slate-800 group-hover:text-blue-700">{user.name}</p>
              <p className="text-sm text-slate-500">{user.isAdmin ? 'Admin' : 'Player'}</p>
            </div>
          </button>
        ))}
      </div>

      <div className="mt-6 pt-6 border-t border-slate-100">
        <Link 
            to="/register" 
            className="flex items-center justify-center gap-2 w-full py-3 border-2 border-dashed border-slate-300 rounded-lg text-slate-500 font-bold hover:border-blue-400 hover:text-blue-600 transition-all"
        >
            <UserPlus size={18} /> Create New Profile
        </Link>
      </div>
      
      <div className="mt-4 text-center text-xs text-slate-400">
        This is a demo environment. No passwords required.
      </div>
    </div>
  );
};