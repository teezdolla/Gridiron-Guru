import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Trophy, Calendar, ShieldCheck, LogOut, LayoutDashboard } from 'lucide-react';

export const Layout = ({ children }: { children?: React.ReactNode }) => {
  const { currentUser, logout } = useApp();
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path ? 'bg-slate-800 text-white' : 'text-slate-300 hover:bg-slate-800 hover:text-white';

  // If no user (and we are not on a public page like login, though protected routes handles this),
  // just render children (likely the login page).
  if (!currentUser) {
    return <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">{children}</div>;
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <nav className="bg-slate-900 text-white shadow-lg sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center">
              <Link to="/" className="flex-shrink-0 font-bold text-xl flex items-center gap-2">
                <Trophy className="h-6 w-6 text-yellow-400" />
                <span className="hidden sm:block">Gridiron Guru</span>
              </Link>
              <div className="hidden md:block">
                <div className="ml-10 flex items-baseline space-x-4">
                  <Link to="/" className={`px-3 py-2 rounded-md text-sm font-medium ${isActive('/')}`}>Dashboard</Link>
                  <Link to="/leaderboard" className={`px-3 py-2 rounded-md text-sm font-medium ${isActive('/leaderboard')}`}>Leaderboard</Link>
                  {currentUser.isAdmin && (
                    <Link to="/admin" className={`px-3 py-2 rounded-md text-sm font-medium ${isActive('/admin')}`}>Admin</Link>
                  )}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <span className="text-2xl">{currentUser.avatar}</span>
                <span className="text-sm font-medium hidden sm:block">{currentUser.name}</span>
              </div>
              <button onClick={logout} className="p-2 rounded-full hover:bg-slate-700 text-slate-400 hover:text-white">
                <LogOut className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
        {/* Mobile Menu */}
        <div className="md:hidden border-t border-slate-800 flex justify-around p-2 bg-slate-900">
            <Link to="/" className={`flex flex-col items-center p-2 rounded w-full ${isActive('/')}`}>
                <Calendar className="h-5 w-5" />
                <span className="text-[10px] mt-1 uppercase font-bold">Weeks</span>
            </Link>
            <Link to="/leaderboard" className={`flex flex-col items-center p-2 rounded w-full ${isActive('/leaderboard')}`}>
                <LayoutDashboard className="h-5 w-5" />
                <span className="text-[10px] mt-1 uppercase font-bold">Standings</span>
            </Link>
            {currentUser.isAdmin && (
                <Link to="/admin" className={`flex flex-col items-center p-2 rounded w-full ${isActive('/admin')}`}>
                    <ShieldCheck className="h-5 w-5" />
                    <span className="text-[10px] mt-1 uppercase font-bold">Admin</span>
                </Link>
            )}
        </div>
      </nav>

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {children}
      </main>
    </div>
  );
};
