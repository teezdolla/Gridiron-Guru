import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { GameStatus, WeekStatus } from '../types';
import { Save, Settings, PlayCircle, Edit3, Calendar, Zap } from 'lucide-react';

export const Admin = () => {
  const { weeks, games, updateGameScore, updateGameLines, toggleWeekStatus, simulateWeekResults, isAdmin } = useApp();
  const [selectedWeekId, setSelectedWeekId] = useState(weeks[weeks.length - 1].id); // Default to latest
  const [activeTab, setActiveTab] = useState<'scores' | 'lines' | 'schedule'>('scores');
  
  // Local states for inputs
  const [scoreInputs, setScoreInputs] = useState<Record<string, { home: string, away: string }>>({});
  const [lineInputs, setLineInputs] = useState<Record<string, { spread: string, total: string, homeMl: string, awayMl: string, lockTime: string }>>({});

  if (!isAdmin) return <div className="p-8 text-red-500">Access Denied</div>;

  const gamesForWeek = games.filter(g => g.weekId === selectedWeekId);
  const currentWeek = weeks.find(w => w.id === selectedWeekId);

  // --- Handlers ---
  
  const handleScoreChange = (gameId: string, type: 'home'|'away', val: string) => {
    setScoreInputs(prev => ({
        ...prev,
        [gameId]: { ...prev[gameId], [type]: val }
    }));
  };

  const handleLineChange = (gameId: string, field: string, val: string) => {
      setLineInputs(prev => ({
          ...prev,
          [gameId]: { ...prev[gameId], [field]: val }
      }));
  };

  const saveScore = (gameId: string) => {
    const inputs = scoreInputs[gameId];
    if (inputs && inputs.home !== '' && inputs.away !== '') {
        updateGameScore(gameId, parseInt(inputs.home), parseInt(inputs.away));
    }
  };

  const saveLine = (gameId: string) => {
      const inputs = lineInputs[gameId];
      if (!inputs) return;

      const updates: any = {};
      if (inputs.spread) updates.spread = parseFloat(inputs.spread);
      if (inputs.total) updates.total = parseFloat(inputs.total);
      if (inputs.homeMl) updates.homeMl = parseInt(inputs.homeMl);
      if (inputs.awayMl) updates.awayMl = parseInt(inputs.awayMl);
      if (inputs.lockTime) updates.lockTime = new Date(inputs.lockTime).toISOString();

      updateGameLines(gameId, updates);
  };

  // Helper to format ISO to datetime-local input value (YYYY-MM-DDTHH:mm)
  const toLocalInputValue = (isoString?: string) => {
    if (!isoString) return '';
    const date = new Date(isoString);
    // Basic hack to get local string for input type="datetime-local"
    // A robust solution would handle timezone offsets more carefully
    const offset = date.getTimezoneOffset() * 60000;
    const localISOTime = (new Date(date.getTime() - offset)).toISOString().slice(0, 16);
    return localISOTime;
  };

  // --- Tabs UI ---

  return (
    <div className="space-y-8 pb-20">
        {/* Header */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row justify-between md:items-center gap-4">
            <div className="flex items-center gap-3">
                <div className="bg-slate-100 p-3 rounded-full">
                    <Settings className="text-slate-600" size={24} />
                </div>
                <div>
                    <h2 className="text-xl font-bold text-slate-900">Commissioner Tools</h2>
                    <p className="text-sm text-slate-500">Manage schedule, lines, and results</p>
                </div>
            </div>
            
            {/* Week Selector */}
            <div className="flex gap-2 overflow-x-auto max-w-full pb-2 md:pb-0">
                {weeks.map(w => (
                    <button
                        key={w.id}
                        onClick={() => setSelectedWeekId(w.id)}
                        className={`px-4 py-2 rounded-full text-sm font-bold whitespace-nowrap transition-colors flex-shrink-0 ${
                            selectedWeekId === w.id 
                            ? 'bg-slate-900 text-white shadow-md' 
                            : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                    >
                        {w.id === 14 ? 'Rivalry' : `W${w.id}`}
                    </button>
                ))}
            </div>
        </div>

        {/* Week Status Banner */}
        {currentWeek && (
            <div className="bg-slate-900 text-white p-6 rounded-xl shadow-lg flex flex-col md:flex-row justify-between items-center gap-4">
                <div>
                    <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Current Week Status</span>
                    <div className="flex items-center gap-3">
                        <h3 className="text-2xl font-bold">{currentWeek.label}</h3>
                        <span className={`px-3 py-1 rounded text-xs font-bold uppercase ${
                            currentWeek.status === WeekStatus.OPEN ? 'bg-green-500 text-white' :
                            currentWeek.status === WeekStatus.LOCKED ? 'bg-red-500 text-white' : 'bg-blue-500 text-white'
                        }`}>
                            {currentWeek.status}
                        </span>
                    </div>
                </div>
                <div className="flex gap-2">
                    {currentWeek.status !== WeekStatus.OPEN && (
                        <button onClick={() => toggleWeekStatus(currentWeek.id, WeekStatus.OPEN)} className="px-4 py-2 bg-green-600 hover:bg-green-500 rounded-lg font-bold text-sm transition-colors">
                            Open Picks
                        </button>
                    )}
                    {currentWeek.status !== WeekStatus.LOCKED && (
                        <button onClick={() => toggleWeekStatus(currentWeek.id, WeekStatus.LOCKED)} className="px-4 py-2 bg-red-600 hover:bg-red-500 rounded-lg font-bold text-sm transition-colors">
                            Lock Picks
                        </button>
                    )}
                    {currentWeek.status !== WeekStatus.SCORED && (
                        <button onClick={() => simulateWeekResults(currentWeek.id)} className="px-4 py-2 bg-blue-600 hover:bg-blue-500 rounded-lg font-bold text-sm transition-colors flex items-center gap-2">
                            <Zap size={16} /> Sim Results
                        </button>
                    )}
                </div>
            </div>
        )}

        {/* Content Tabs */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="flex border-b border-slate-200">
                <button 
                    onClick={() => setActiveTab('scores')}
                    className={`flex-1 py-4 text-sm font-bold border-b-2 transition-colors flex items-center justify-center gap-2 ${
                        activeTab === 'scores' ? 'border-blue-600 text-blue-600 bg-blue-50/50' : 'border-transparent text-slate-500 hover:bg-slate-50'
                    }`}
                >
                    <PlayCircle size={18} /> Game Scores
                </button>
                <button 
                    onClick={() => setActiveTab('lines')}
                    className={`flex-1 py-4 text-sm font-bold border-b-2 transition-colors flex items-center justify-center gap-2 ${
                        activeTab === 'lines' ? 'border-blue-600 text-blue-600 bg-blue-50/50' : 'border-transparent text-slate-500 hover:bg-slate-50'
                    }`}
                >
                    <Edit3 size={18} /> Edit Lines & Locks
                </button>
            </div>

            <div className="p-6">
                {activeTab === 'scores' && (
                    <div className="space-y-4">
                        {gamesForWeek.map(game => (
                            <div key={game.id} className="flex flex-col md:flex-row md:items-center justify-between p-4 border border-slate-200 rounded-lg bg-slate-50/50">
                                <div className="mb-3 md:mb-0 w-40">
                                    <div className="font-bold text-slate-800">{game.awayTeamId} @ {game.homeTeamId}</div>
                                    <div className="text-slate-400 text-xs mt-1">{new Date(game.startTime).toLocaleDateString()}</div>
                                </div>
                                
                                <div className="flex items-center gap-4">
                                    <div className="flex flex-col items-center">
                                        <label className="text-[10px] text-slate-400 mb-1 uppercase font-bold">{game.awayTeamId}</label>
                                        <input 
                                            type="number" 
                                            className="w-20 p-2 border border-slate-300 rounded text-center font-mono font-bold focus:ring-2 focus:ring-blue-500 outline-none"
                                            placeholder={game.awayScore?.toString() || '-'}
                                            onChange={(e) => handleScoreChange(game.id, 'away', e.target.value)}
                                        />
                                    </div>
                                    <span className="text-slate-300 font-bold text-xl">@</span>
                                    <div className="flex flex-col items-center">
                                        <label className="text-[10px] text-slate-400 mb-1 uppercase font-bold">{game.homeTeamId}</label>
                                        <input 
                                            type="number" 
                                            className="w-20 p-2 border border-slate-300 rounded text-center font-mono font-bold focus:ring-2 focus:ring-blue-500 outline-none"
                                            placeholder={game.homeScore?.toString() || '-'}
                                            onChange={(e) => handleScoreChange(game.id, 'home', e.target.value)}
                                        />
                                    </div>
                                    <button 
                                        onClick={() => saveScore(game.id)}
                                        className="ml-4 p-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors shadow-sm"
                                        title="Save Score"
                                    >
                                        <Save size={20} />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {activeTab === 'lines' && (
                    <div className="space-y-4">
                        {gamesForWeek.map(game => (
                            <div key={game.id} className="p-4 border border-slate-200 rounded-lg bg-white">
                                <div className="flex justify-between items-center mb-4">
                                    <div>
                                        <span className="font-bold text-slate-800 block">{game.awayTeamId} @ {game.homeTeamId}</span>
                                        <span className="text-xs text-slate-400">{new Date(game.startTime).toLocaleString()}</span>
                                    </div>
                                    <button 
                                        onClick={() => saveLine(game.id)}
                                        className="text-xs bg-slate-900 text-white px-3 py-1.5 rounded font-bold hover:bg-slate-700 transition-colors"
                                    >
                                        Update Game
                                    </button>
                                </div>
                                
                                <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                                    <div>
                                        <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Spread (Home)</label>
                                        <input 
                                            type="number" 
                                            step="0.5"
                                            className="w-full p-2 border border-slate-200 rounded bg-slate-50 font-mono text-sm"
                                            placeholder={game.spread.toString()}
                                            onChange={(e) => handleLineChange(game.id, 'spread', e.target.value)}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Total</label>
                                        <input 
                                            type="number" 
                                            step="0.5"
                                            className="w-full p-2 border border-slate-200 rounded bg-slate-50 font-mono text-sm"
                                            placeholder={game.total.toString()}
                                            onChange={(e) => handleLineChange(game.id, 'total', e.target.value)}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Away ML</label>
                                        <input 
                                            type="number" 
                                            className="w-full p-2 border border-slate-200 rounded bg-slate-50 font-mono text-sm"
                                            placeholder={game.awayMl.toString()}
                                            onChange={(e) => handleLineChange(game.id, 'awayMl', e.target.value)}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Home ML</label>
                                        <input 
                                            type="number" 
                                            className="w-full p-2 border border-slate-200 rounded bg-slate-50 font-mono text-sm"
                                            placeholder={game.homeMl.toString()}
                                            onChange={(e) => handleLineChange(game.id, 'homeMl', e.target.value)}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-[10px] font-bold text-blue-500 uppercase mb-1">Lock Time</label>
                                        <input 
                                            type="datetime-local" 
                                            className="w-full p-2 border border-slate-200 rounded bg-slate-50 font-mono text-sm focus:ring-blue-500 focus:border-blue-500"
                                            defaultValue={toLocalInputValue(game.lockTime)}
                                            onChange={(e) => handleLineChange(game.id, 'lockTime', e.target.value)}
                                        />
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    </div>
  );
};