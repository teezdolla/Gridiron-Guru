import React from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { ChevronRight, Lock, CalendarCheck, Clock } from 'lucide-react';
import { WeekStatus } from '../types';

export const Dashboard = () => {
  const { weeks, currentUser, picks } = useApp();

  const getStatusBadge = (status: WeekStatus) => {
    switch (status) {
      case WeekStatus.OPEN:
        return <span className="bg-green-100 text-green-800 text-xs font-bold px-2 py-1 rounded-full flex items-center gap-1"><Clock className="w-3 h-3"/> Open</span>;
      case WeekStatus.LOCKED:
        return <span className="bg-red-100 text-red-800 text-xs font-bold px-2 py-1 rounded-full flex items-center gap-1"><Lock className="w-3 h-3"/> Locked</span>;
      case WeekStatus.SCORED:
        return <span className="bg-slate-100 text-slate-800 text-xs font-bold px-2 py-1 rounded-full flex items-center gap-1"><CalendarCheck className="w-3 h-3"/> Final</span>;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end">
        <div>
            <h2 className="text-2xl font-bold text-slate-900">Weekly Schedule</h2>
            <p className="text-slate-500 text-sm">Select a week to make picks or view results.</p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {weeks.map(week => {
            const userPicksForWeek = picks.filter(p => p.userId === currentUser?.id && p.weekId === week.id);
            const picksMade = userPicksForWeek.length;
            
            return (
            <Link 
                key={week.id} 
                to={`/week/${week.id}`}
                className="bg-white rounded-lg shadow-sm border border-slate-200 hover:shadow-md hover:border-blue-300 transition-all p-5 flex flex-col justify-between h-40 group"
            >
                <div className="flex justify-between items-start">
                    <div>
                        <h3 className="font-bold text-lg text-slate-900 group-hover:text-blue-600">{week.label}</h3>
                        <p className="text-xs text-slate-500 mt-1">Deadline: {new Date(week.deadline).toLocaleDateString()}</p>
                    </div>
                    {getStatusBadge(week.status)}
                </div>

                <div className="mt-4">
                    {week.status === WeekStatus.OPEN && (
                        <div className="text-sm text-slate-600">
                            {picksMade === 6 ? 
                                <span className="text-green-600 font-medium">All picks submitted</span> : 
                                <span className={picksMade > 0 ? 'text-orange-500' : 'text-slate-400'}>{picksMade}/6 Picks made</span>
                            }
                        </div>
                    )}
                    {week.status !== WeekStatus.OPEN && (
                        <div className="text-sm text-slate-500">View Results</div>
                    )}
                </div>
            </Link>
            );
        })}
      </div>
    </div>
  );
};