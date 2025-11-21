import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { ArrowLeft, CheckCircle, XCircle, MinusCircle, Clock, ChevronRight } from 'lucide-react';
import { Pick, Game, PickType, GameStatus, Week } from '../types';
import { TEAMS } from '../constants';
import clsx from 'clsx';

// --- Helper to calculate single pick result ---
const getPickResult = (pick: Pick, game: Game | undefined) => {
  if (!game) return { status: 'UNKNOWN', points: 0 };
  if (game.status !== GameStatus.FINAL) return { status: 'PENDING', points: 0 };
  
  const { homeScore = 0, awayScore = 0, spread, total, homeMl, awayMl } = game;
  let isCorrect = false;
  let points = 0;
  let isPush = false;

  switch (pick.type) {
    case PickType.ATS_HOME:
      // Home -7 covers if HomeScore + (-7) > AwayScore
      if ((homeScore + spread) > awayScore) isCorrect = true;
      else if ((homeScore + spread) === awayScore) isPush = true;
      break;
    case PickType.ATS_AWAY:
      // Away +7 covers if HomeScore + (-7) < AwayScore
      // Equivalent to AwayScore + 7 > HomeScore? No, spread is relative to home.
      // Logic: Home Score + Spread vs Away Score. 
      // If spread is -7 (Home favored), Away needs to lose by less than 7 or win.
      // Equation: (HomeScore + Spread) < AwayScore means Away covered.
      if ((homeScore + spread) < awayScore) isCorrect = true;
      else if ((homeScore + spread) === awayScore) isPush = true;
      break;
    case PickType.OU_OVER:
      if ((homeScore + awayScore) > total) isCorrect = true;
      else if ((homeScore + awayScore) === total) isPush = true;
      break;
    case PickType.OU_UNDER:
      if ((homeScore + awayScore) < total) isCorrect = true;
      else if ((homeScore + awayScore) === total) isPush = true;
      break;
    case PickType.ML_HOME:
      if (homeScore > awayScore) {
        isCorrect = true;
        points = Math.round(Math.abs(homeMl) / 100);
      }
      break;
    case PickType.ML_AWAY:
      if (awayScore > homeScore) {
        isCorrect = true;
        points = Math.round(Math.abs(awayMl) / 100);
      }
      break;
  }

  if (isCorrect) {
    // ATS/OU are 1 point. ML points calculated above.
    if (pick.type !== PickType.ML_HOME && pick.type !== PickType.ML_AWAY) {
        points = 1;
    }
    return { status: 'WIN', points };
  }
  
  if (isPush) return { status: 'PUSH', points: 0 };

  return { status: 'LOSS', points: 0 };
};

// --- Helper to format pick description ---
const getPickDescription = (pick: Pick, game: Game | undefined) => {
    if (!game) return 'Unknown Game';
    const home = TEAMS[game.homeTeamId];
    const away = TEAMS[game.awayTeamId];
    if (!home || !away) return 'Unknown Teams';

    switch (pick.type) {
        case PickType.ATS_HOME:
            return `${home.abbrev} ${game.spread > 0 ? '+' : ''}${game.spread}`;
        case PickType.ATS_AWAY:
            return `${away.abbrev} ${game.spread * -1 > 0 ? '+' : ''}${game.spread * -1}`;
        case PickType.OU_OVER:
            return `Over ${game.total}`;
        case PickType.OU_UNDER:
            return `Under ${game.total}`;
        case PickType.ML_HOME:
            return `${home.abbrev} ML (${game.homeMl > 0 ? '+' : ''}${game.homeMl})`;
        case PickType.ML_AWAY:
            return `${away.abbrev} ML (${game.awayMl > 0 ? '+' : ''}${game.awayMl})`;
        default:
            return 'Unknown Pick';
    }
};

export const Leaderboard = () => {
  const { calculateLeaderboard, users, picks, games, weeks } = useApp();
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  
  const leaderboardData = calculateLeaderboard();

  const getUserName = (id: string) => users.find(u => u.id === id)?.name || id;
  const getUserAvatar = (id: string) => users.find(u => u.id === id)?.avatar || '';

  // --- User History View ---
  if (selectedUserId) {
    const user = users.find(u => u.id === selectedUserId);
    const userPicks = picks.filter(p => p.userId === selectedUserId);
    
    // Sort weeks descending to show newest first
    const sortedWeeks = [...weeks].sort((a, b) => b.id - a.id);

    return (
        <div className="space-y-6 pb-20">
            <button 
                onClick={() => setSelectedUserId(null)}
                className="flex items-center text-slate-500 hover:text-slate-800 font-medium transition-colors"
            >
                <ArrowLeft size={20} className="mr-1" /> Back to Standings
            </button>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex items-center gap-4">
                <div className="text-4xl bg-slate-100 p-4 rounded-full">{user?.avatar}</div>
                <div>
                    <h2 className="text-2xl font-bold text-slate-900">{user?.name}</h2>
                    <p className="text-slate-500">Pick History & Results</p>
                </div>
                <div className="ml-auto text-right hidden sm:block">
                    <div className="text-sm text-slate-400 uppercase font-bold tracking-wider">Total Points</div>
                    <div className="text-3xl font-bold text-blue-600">
                        {leaderboardData.find(l => l.userId === selectedUserId)?.points || 0}
                    </div>
                </div>
            </div>

            <div className="space-y-8">
                {sortedWeeks.map(week => {
                    const picksForWeek = userPicks.filter(p => p.weekId === week.id);
                    if (picksForWeek.length === 0) return null;

                    return (
                        <div key={week.id} className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                            <div className="bg-slate-50 px-6 py-3 border-b border-slate-200 flex justify-between items-center">
                                <h3 className="font-bold text-slate-800">{week.label}</h3>
                                <span className="text-xs text-slate-500 font-medium uppercase tracking-wider">
                                    {picksForWeek.length} Picks
                                </span>
                            </div>
                            <div className="divide-y divide-slate-100">
                                {picksForWeek.map(pick => {
                                    const game = games.find(g => g.id === pick.gameId);
                                    const result = getPickResult(pick, game);
                                    const desc = getPickDescription(pick, game);
                                    const gameLabel = game ? `${TEAMS[game.awayTeamId]?.abbrev || game.awayTeamId} @ ${TEAMS[game.homeTeamId]?.abbrev || game.homeTeamId}` : 'Unknown Game';

                                    return (
                                        <div key={pick.id} className="p-4 flex items-center justify-between hover:bg-slate-50 transition-colors">
                                            <div className="flex-1">
                                                <div className="text-sm text-slate-500 mb-1">{gameLabel}</div>
                                                <div className="font-bold text-slate-900">{desc}</div>
                                            </div>
                                            
                                            <div className="flex items-center gap-4">
                                                {result.status === 'WIN' && (
                                                    <div className="flex items-center gap-1.5 text-green-600 font-bold bg-green-50 px-3 py-1 rounded-full">
                                                        <CheckCircle size={16} /> 
                                                        <span>+{result.points}</span>
                                                    </div>
                                                )}
                                                {result.status === 'LOSS' && (
                                                    <div className="flex items-center gap-1.5 text-red-500 font-bold bg-red-50 px-3 py-1 rounded-full">
                                                        <XCircle size={16} /> 
                                                        <span>0</span>
                                                    </div>
                                                )}
                                                {result.status === 'PUSH' && (
                                                    <div className="flex items-center gap-1.5 text-slate-500 font-bold bg-slate-100 px-3 py-1 rounded-full">
                                                        <MinusCircle size={16} /> 
                                                        <span>0</span>
                                                    </div>
                                                )}
                                                {result.status === 'PENDING' && (
                                                    <div className="flex items-center gap-1.5 text-slate-400 font-bold bg-slate-50 px-3 py-1 rounded-full">
                                                        <Clock size={16} /> 
                                                        <span>--</span>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
  }

  // --- Main Leaderboard View ---
  
  const chartData = leaderboardData.map(d => ({
    name: getUserName(d.userId).split(' ')[0], // First name for chart
    points: d.points
  }));

  return (
    <div className="space-y-8">
       <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h2 className="text-xl font-bold mb-4 text-slate-800">Season Standings</h2>
          <div className="overflow-x-auto">
            <table className="min-w-full">
                <thead>
                    <tr className="border-b border-slate-200 text-left">
                        <th className="py-3 px-4 text-xs font-bold text-slate-500 uppercase">Rank</th>
                        <th className="py-3 px-4 text-xs font-bold text-slate-500 uppercase">Player</th>
                        <th className="py-3 px-4 text-xs font-bold text-slate-500 uppercase text-right">Correct Picks</th>
                        <th className="py-3 px-4 text-xs font-bold text-slate-500 uppercase text-right">Total Points</th>
                    </tr>
                </thead>
                <tbody>
                    {leaderboardData.map((entry, idx) => (
                        <tr 
                            key={entry.userId} 
                            onClick={() => setSelectedUserId(entry.userId)}
                            className="border-b border-slate-100 hover:bg-blue-50 cursor-pointer transition-colors group"
                        >
                            <td className="py-4 px-4 text-slate-900 font-bold">
                                {idx === 0 ? '👑' : idx + 1}
                            </td>
                            <td className="py-4 px-4">
                                <div className="flex items-center gap-3">
                                    <span className="text-2xl">{getUserAvatar(entry.userId)}</span>
                                    <div className="flex flex-col">
                                        <span className="font-medium text-slate-900 group-hover:text-blue-700 transition-colors flex items-center gap-1">
                                            {getUserName(entry.userId)}
                                            <ChevronRight size={14} className="opacity-0 group-hover:opacity-100 text-blue-400 transition-opacity" />
                                        </span>
                                    </div>
                                </div>
                            </td>
                            <td className="py-4 px-4 text-right text-slate-600 font-mono">{entry.correct}</td>
                            <td className="py-4 px-4 text-right font-bold text-blue-600 text-lg font-mono">{entry.points}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
          </div>
       </div>

       {/* Chart */}
       <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wide mb-6">Points Distribution</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                    <YAxis hide />
                    <Tooltip 
                        cursor={{ fill: '#f1f5f9' }}
                        contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                    />
                    <Bar dataKey="points" radius={[4, 4, 0, 0]}>
                        {chartData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={index === 0 ? '#2563eb' : '#94a3b8'} />
                        ))}
                    </Bar>
                </BarChart>
            </ResponsiveContainer>
          </div>
       </div>
    </div>
  );
};
