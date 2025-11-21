import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Pick, PickType, Game, WeekStatus, Team, GameStatus } from '../types';
import { TEAMS } from '../constants';
import { Save, CheckCircle, AlertTriangle, Lock, X, MapPin, CloudSun, Warehouse, Moon, CalendarClock, PlayCircle, Trophy } from 'lucide-react';
import clsx from 'clsx';

export const PickSheet = () => {
  const { weekId } = useParams();
  const navigate = useNavigate();
  const { weeks, games, picks, currentUser, savePicks } = useApp();
  
  const currentWeek = weeks.find(w => w.id === Number(weekId));
  const weekGames = games.filter(g => g.weekId === Number(weekId));

  const [draftPicks, setDraftPicks] = useState<Pick[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  // Load existing picks for this week into local draft state on mount
  useEffect(() => {
    if (currentUser && weekId) {
      const existing = picks.filter(p => p.userId === currentUser.id && p.weekId === Number(weekId));
      setDraftPicks(existing);
    }
  }, [currentUser, weekId, picks]); // Re-run if global picks change (e.g. after save)

  if (!currentWeek) return <div className="p-8 text-center">Week not found</div>;

  // Check if entire week is locked by status
  const isWeekGloballyLocked = currentWeek.status !== WeekStatus.OPEN;

  // Helper to check if a specific game is locked
  const isGameLocked = (game: Game) => {
    if (isWeekGloballyLocked) return true;
    const now = new Date();
    
    // 1. Individual Game Lock Time (Overrides week deadline)
    if (game.lockTime) {
        return now > new Date(game.lockTime);
    }

    // 2. General Week Deadline
    if (currentWeek.deadline) {
        return now > new Date(currentWeek.deadline);
    }

    return false;
  };

  // --- Helper Functions ---

  const isMoneyline = (type: PickType) => type === PickType.ML_HOME || type === PickType.ML_AWAY;
  
  // "Standard" picks are ATS or OU. These share the 5-pick limit.
  const isStandard = (type: PickType) => !isMoneyline(type);

  const getPickCount = (group: 'STANDARD' | 'ML') => {
    if (group === 'ML') {
      return draftPicks.filter(p => isMoneyline(p.type)).length;
    }
    return draftPicks.filter(p => isStandard(p.type)).length;
  };

  const isSelected = (gameId: string, type: PickType): boolean => {
    return draftPicks.some(p => p.gameId === gameId && p.type === type);
  };

  // --- Core Toggle Logic ---
  const togglePick = (gameId: string, type: PickType) => {
    const targetGame = weekGames.find(g => g.id === gameId);
    if (!targetGame) return;

    if (isGameLocked(targetGame)) {
        setError("This game is locked and cannot be changed.");
        return;
    }

    setSuccess(false);
    setError(null);

    // 1. Deselect if clicking the exact same button
    if (isSelected(gameId, type)) {
      setDraftPicks(prev => prev.filter(p => !(p.gameId === gameId && p.type === type)));
      return;
    }

    const newPickObj: Pick = { 
        id: Math.random().toString(), 
        gameId, 
        userId: currentUser!.id, 
        weekId: Number(weekId), 
        type, 
        timestamp: new Date().toISOString() 
    };

    // 2. Moneyline Logic: "Global Radio Button"
    // Enforce exactly 1 Moneyline pick across all games.
    if (isMoneyline(type)) {
        setDraftPicks(prev => {
            // Filter out ANY existing Moneyline pick (from this game OR other games)
            const nonMlPicks = prev.filter(p => !isMoneyline(p.type));
            // Add the new one
            return [...nonMlPicks, newPickObj];
        });
        return;
    }

    // 3. Standard Logic (ATS/OU): "Radio Button per Game" + "Max 5 Global"
    if (isStandard(type)) {
        // We check the limit based on OTHER games.
        // If we are just swapping a pick within the same game (e.g. ATS->OU), 
        // the count of "active games" doesn't increase, so we shouldn't block it.
        const standardPicksOnOtherGames = draftPicks.filter(p => 
            isStandard(p.type) && p.gameId !== gameId
        );

        // Check Global Limit
        if (standardPicksOnOtherGames.length >= 5) {
            setError("Limit Reached: You have already selected 5 Spread/Total picks.");
            window.scrollTo({ top: 0, behavior: 'smooth' });
            return;
        }

        setDraftPicks(prev => {
            // Keep ML picks (they are separate)
            const mlPicks = prev.filter(p => isMoneyline(p.type));
            
            // Keep Standard picks from OTHER games
            // This filter effectively removes any existing ATS/OU pick for THIS game (Radio behavior)
            const otherStandardPicks = prev.filter(p => 
                isStandard(p.type) && p.gameId !== gameId
            );

            // Add new pick
            return [...mlPicks, ...otherStandardPicks, newPickObj];
        });
    }
  };

  const handleInitialSubmit = () => {
    const standardCount = getPickCount('STANDARD');
    const mlCount = getPickCount('ML');

    if (standardCount !== 5) {
      setError(`You have ${standardCount} spread/total pick${standardCount === 1 ? '' : 's'}. You must select exactly 5.`);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (mlCount !== 1) {
      setError(`You have ${mlCount} moneyline pick${mlCount === 1 ? '' : 's'}. You must select exactly 1.`);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    // Open confirmation modal instead of saving immediately
    setShowConfirmModal(true);
  };

  const confirmSubmit = () => {
    savePicks(draftPicks);
    setShowConfirmModal(false);
    setSuccess(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setTimeout(() => navigate('/'), 1500);
  };

  const standardCount = getPickCount('STANDARD');
  const mlCount = getPickCount('ML');

  // Helper for Modal Summary
  const getPickLabel = (pick: Pick) => {
      const game = weekGames.find(g => g.id === pick.gameId);
      if (!game) return { matchup: 'Unknown', label: 'Unknown' };

      const home = TEAMS[game.homeTeamId] || { abbrev: game.homeTeamId };
      const away = TEAMS[game.awayTeamId] || { abbrev: game.awayTeamId };
      const matchup = `${away.abbrev} @ ${home.abbrev}`;

      let label = '';
      switch (pick.type) {
        case PickType.ATS_HOME: label = `${home.abbrev} ${game.spread > 0 ? '+' : ''}${game.spread}`; break;
        case PickType.ATS_AWAY: label = `${away.abbrev} ${game.spread * -1 > 0 ? '+' : ''}${game.spread * -1}`; break;
        case PickType.OU_OVER: label = `Over ${game.total}`; break;
        case PickType.OU_UNDER: label = `Under ${game.total}`; break;
        case PickType.ML_HOME: label = `${home.abbrev} ML (${game.homeMl > 0 ? '+' : ''}${game.homeMl})`; break;
        case PickType.ML_AWAY: label = `${away.abbrev} ML (${game.awayMl > 0 ? '+' : ''}${game.awayMl})`; break;
      }
      return { matchup, label };
  };

  return (
    <div className="pb-40 md:pb-32">
      {/* Sticky Header */}
      <div className="mb-6 flex flex-col md:flex-row md:items-center md:justify-between bg-white/95 backdrop-blur p-4 rounded-lg shadow-md border border-slate-200 sticky top-16 z-30 transition-all">
        <div>
          <h2 className="text-xl md:text-2xl font-bold text-slate-900">{currentWeek.label} Picks</h2>
          <div className="flex flex-wrap gap-2 md:gap-4 text-sm mt-1">
            <div className={clsx("flex items-center gap-1", standardCount === 5 ? "text-green-600 font-bold" : "text-slate-500")}>
              {standardCount === 5 && <CheckCircle size={14}/>} ATS/OU: {standardCount}/5
            </div>
            <div className={clsx("flex items-center gap-1", mlCount === 1 ? "text-green-600 font-bold" : "text-slate-500")}>
              {mlCount === 1 && <CheckCircle size={14}/>} Moneyline: {mlCount}/1
            </div>
          </div>
        </div>
        {isWeekGloballyLocked && (
            <div className="bg-red-100 text-red-800 px-4 py-2 rounded flex items-center gap-2 font-bold mt-2 md:mt-0 w-fit">
                <Lock size={18} /> Week Locked
            </div>
        )}
      </div>

      {/* Alerts */}
      {error && (
        <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 text-red-800 rounded-r-md flex items-start gap-3 shadow-sm">
            <AlertTriangle className="flex-shrink-0 w-5 h-5 mt-0.5" /> 
            <div className="text-sm md:text-base">
                <span className="font-bold block">Action Required</span>
                {error}
            </div>
        </div>
      )}
      
      {success && (
        <div className="mb-6 p-4 bg-green-50 border-l-4 border-green-500 text-green-800 rounded-r-md flex items-center gap-3 shadow-sm">
            <CheckCircle className="w-5 h-5" /> 
            <span className="font-bold text-sm md:text-base">Picks Saved Successfully! Taking you back...</span>
        </div>
      )}

      {/* Game List */}
      <div className="space-y-4 md:space-y-6">
        {weekGames.map(game => (
          <GameRow 
            key={game.id} 
            game={game} 
            isLocked={isGameLocked(game)}
            onToggle={togglePick} 
            isSelected={isSelected} 
          />
        ))}
      </div>

      {/* Footer Submit Bar */}
      {!isWeekGloballyLocked && (
        <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t border-slate-200 shadow-[0_-4px_10px_-3px_rgba(0,0,0,0.1)] z-40 safe-area-pb">
          <div className="max-w-5xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4">
             <div className="text-xs space-y-1 w-full sm:w-auto text-center sm:text-left hidden sm:block">
                <p className={clsx("transition-colors", standardCount === 5 ? "text-green-600 font-medium" : "text-slate-500")}>
                    • Select exactly 5 Spread or Total picks
                </p>
                <p className={clsx("transition-colors", mlCount === 1 ? "text-green-600 font-medium" : "text-slate-500")}>
                    • Select exactly 1 Moneyline pick
                </p>
             </div>
             <button 
                onClick={handleInitialSubmit}
                className={clsx(
                    "w-full sm:w-auto font-bold py-3 px-8 rounded-lg flex items-center justify-center gap-2 transition-all shadow-md active:scale-95 touch-manipulation",
                    (standardCount === 5 && mlCount === 1) 
                        ? "bg-blue-600 hover:bg-blue-700 text-white" 
                        : "bg-slate-200 text-slate-400 cursor-not-allowed"
                )}
             >
               <Save size={20} /> 
               {(standardCount === 5 && mlCount === 1) ? "Submit Picks" : "Incomplete"}
             </button>
          </div>
        </div>
      )}

      {/* Confirmation Modal */}
      {showConfirmModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm">
              <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg flex flex-col max-h-[85vh] animate-in fade-in zoom-in duration-200">
                  <div className="bg-slate-50 px-6 py-4 border-b border-slate-200 flex justify-between items-center flex-shrink-0 rounded-t-2xl">
                      <h3 className="font-bold text-lg text-slate-800">Confirm Your Selections</h3>
                      <button onClick={() => setShowConfirmModal(false)} className="text-slate-400 hover:text-slate-600 p-1">
                          <X size={20} />
                      </button>
                  </div>
                  <div className="p-6 overflow-y-auto custom-scrollbar">
                      <div className="mb-6">
                          <h4 className="text-xs font-bold uppercase text-slate-400 mb-2">ATS / Total Picks (5)</h4>
                          <div className="space-y-2">
                              {draftPicks.filter(p => isStandard(p.type)).map(pick => {
                                  const details = getPickLabel(pick);
                                  return (
                                      <div key={pick.id} className="flex justify-between items-center bg-slate-50 p-3 rounded-lg border border-slate-100">
                                          <span className="text-xs text-slate-500 font-medium truncate mr-2">{details.matchup}</span>
                                          <span className="font-bold text-slate-800 whitespace-nowrap">{details.label}</span>
                                      </div>
                                  );
                              })}
                          </div>
                      </div>
                      <div className="mb-6">
                          <h4 className="text-xs font-bold uppercase text-slate-400 mb-2">Moneyline Pick (1)</h4>
                          <div className="space-y-2">
                              {draftPicks.filter(p => isMoneyline(p.type)).map(pick => {
                                  const details = getPickLabel(pick);
                                  return (
                                      <div key={pick.id} className="flex justify-between items-center bg-blue-50 p-3 rounded-lg border border-blue-100">
                                          <span className="text-xs text-blue-500 font-medium truncate mr-2">{details.matchup}</span>
                                          <span className="font-bold text-blue-800 whitespace-nowrap">{details.label}</span>
                                      </div>
                                  );
                              })}
                          </div>
                      </div>
                  </div>
                  <div className="p-4 border-t border-slate-200 flex gap-3 flex-shrink-0 rounded-b-2xl bg-white">
                      <button 
                          onClick={() => setShowConfirmModal(false)}
                          className="flex-1 py-3 font-bold text-slate-500 hover:bg-slate-100 rounded-lg transition-colors touch-manipulation"
                      >
                          Go Back
                      </button>
                      <button 
                          onClick={confirmSubmit}
                          className="flex-1 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg shadow-lg transition-transform active:scale-95 touch-manipulation"
                      >
                          Confirm
                      </button>
                  </div>
              </div>
          </div>
      )}

    </div>
  );
};

// --- Sub-components ---

interface PickButtonProps {
    label: string;
    subLabel: string;
    side: 'left' | 'right';
    selected: boolean;
    locked: boolean;
    onClick: () => void;
}

const PickButton = ({ label, subLabel, side, selected, locked, onClick }: PickButtonProps) => (
    <button
        disabled={locked}
        onClick={onClick}
        className={clsx(
            "flex flex-col items-center justify-center border transition-all relative w-full group select-none touch-manipulation",
            // Mobile: min-height 48px (h-12), Desktop: 56px (h-14)
            "h-12 md:h-14", 
            side === 'left' ? 'rounded-l-md border-r-0' : 'rounded-r-md',
            selected 
            ? "bg-blue-600 border-blue-600 text-white ring-2 ring-blue-300 z-10" 
            : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50",
            locked && !selected && "bg-slate-50 opacity-75 cursor-not-allowed text-slate-400",
            !locked && !selected && "active:bg-slate-100"
        )}
    >
        <span className="font-bold text-sm leading-tight truncate px-1 max-w-full">{label}</span>
        <span className={clsx("text-[10px] md:text-xs mt-0.5 font-medium", selected ? "text-blue-100" : "text-slate-400")}>{subLabel}</span>
        
        {selected && (
            <div className="absolute top-1 right-1">
                <div className="w-1.5 h-1.5 bg-white rounded-full shadow-sm"></div>
            </div>
        )}
        {locked && !selected && (
             <div className="absolute top-1 right-1 text-slate-300">
                <Lock size={10} />
            </div>
        )}
    </button>
);

interface GameRowProps {
  game: Game;
  isLocked: boolean;
  onToggle: (id: string, type: PickType) => void;
  isSelected: (id: string, type: PickType) => boolean;
}

const GameRow: React.FC<GameRowProps> = ({ game, isLocked, onToggle, isSelected }) => {
  const fallbackTeam = (teamId: string): Team => ({ 
    id: teamId, 
    name: teamId, 
    abbrev: teamId.substring(0, 3).toUpperCase(), 
    logo: '', 
    color: 'bg-gray-500' 
  });

  const home = TEAMS[game.homeTeamId] || fallbackTeam(game.homeTeamId);
  const away = TEAMS[game.awayTeamId] || fallbackTeam(game.awayTeamId);

  const formatSpread = (val: number) => val > 0 ? `+${val}` : val;
  const formatML = (val: number) => val > 0 ? `+${val}` : val;
  
  // Determine Weather Icon
  const isIndoors = game.weather?.toLowerCase().includes('indoors') || game.weather?.toLowerCase().includes('dome');
  const isNight = game.weather?.toLowerCase().includes('night');
  let WeatherIcon = CloudSun;
  if (isIndoors) WeatherIcon = Warehouse;
  else if (isNight) WeatherIcon = Moon;

  const renderStatus = () => {
    if (game.status === GameStatus.IN_PROGRESS) {
      return (
        <div className="flex items-center gap-2">
           <span className="text-[10px] font-bold uppercase bg-red-100 text-red-600 px-2 py-0.5 rounded-full flex items-center gap-1 animate-pulse border border-red-200">
              <PlayCircle size={10} /> Live
           </span>
           {(game.homeScore !== undefined && game.awayScore !== undefined) && (
             <span className="text-xs font-mono font-bold text-slate-900">
                {game.awayScore} - {game.homeScore}
             </span>
           )}
        </div>
      );
    }
    
    if (game.status === GameStatus.FINAL) {
      return (
        <div className="flex items-center gap-2">
           <span className="text-[10px] font-bold uppercase bg-slate-800 text-white px-2 py-0.5 rounded-full flex items-center gap-1">
              <Trophy size={10} /> Final
           </span>
           <span className="text-xs font-mono font-bold text-slate-900">
              {game.awayScore} - {game.homeScore}
           </span>
        </div>
      );
    }

    return (
        <span className="text-[10px] font-bold uppercase bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full flex items-center gap-1 border border-blue-100">
           <CalendarClock size={10} /> Scheduled
        </span>
    );
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden relative">
      {isLocked && (
          <div className="absolute inset-0 bg-slate-50/30 pointer-events-none z-20 ring-1 ring-slate-200 rounded-lg" />
      )}
      
      {/* Game Info Header */}
      <div className="bg-slate-50 px-4 py-2 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
           <span>{new Date(game.startTime).toLocaleDateString([], { weekday: 'short', hour: 'numeric', minute: '2-digit' })}</span>
           {game.location && (
             <>
                <span className="text-slate-300">|</span>
                <span className="flex items-center gap-1"><MapPin size={12} /> {game.location}</span>
             </>
           )}
           {game.weather && (
             <>
                <span className="text-slate-300">|</span>
                <span className="flex items-center gap-1"><WeatherIcon size={12} /> {game.weather}</span>
             </>
           )}
        </div>
        
        <div className="flex items-center gap-3 self-end sm:self-auto">
            {renderStatus()}
            {isLocked && (
                <div className="flex items-center gap-1 text-[10px] font-bold uppercase text-slate-400 bg-slate-200 px-1.5 py-0.5 rounded" title="Picks Locked">
                    <Lock size={10} /> Locked
                </div>
            )}
        </div>
      </div>

      <div className="p-4 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
        
        {/* Teams */}
        <div className="lg:col-span-4 space-y-3">
          <div className="flex items-center justify-between group">
             <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white text-lg shadow-sm flex-shrink-0 ring-2 ring-offset-1 ring-transparent group-hover:ring-slate-200 transition-all ${away.color}`}>{away.logo}</div>
                <div className="flex flex-col">
                    <span className="font-bold text-slate-900 leading-tight text-base">{away.name}</span>
                    <span className="text-xs text-slate-400 font-bold tracking-wide">{away.abbrev}</span>
                </div>
             </div>
          </div>
          <div className="flex items-center justify-between group">
             <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white text-lg shadow-sm flex-shrink-0 ring-2 ring-offset-1 ring-transparent group-hover:ring-slate-200 transition-all ${home.color}`}>{home.logo}</div>
                <div className="flex flex-col">
                    <span className="font-bold text-slate-900 leading-tight text-base">{home.name}</span>
                    <span className="text-xs text-slate-400 font-bold tracking-wide">{home.abbrev}</span>
                </div>
             </div>
          </div>
        </div>

        {/* Betting Options Grid */}
        {/* Mobile: Stack Vertically (grid-cols-1), Desktop: Side-by-side (grid-cols-3) */}
        <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-3 gap-3 relative z-10 mt-2 lg:mt-0">
           
           {/* Spread */}
           <div className="flex flex-col">
              <span className="text-center text-[10px] uppercase tracking-wider text-slate-400 mb-1 font-bold">Spread</span>
              <div className="flex w-full shadow-sm rounded-md">
                 <PickButton 
                    label={away.abbrev}
                    subLabel={formatSpread(game.spread * -1).toString()}
                    side="left"
                    selected={isSelected(game.id, PickType.ATS_AWAY)}
                    locked={isLocked}
                    onClick={() => onToggle(game.id, PickType.ATS_AWAY)}
                 />
                 <PickButton 
                    label={home.abbrev}
                    subLabel={formatSpread(game.spread).toString()}
                    side="right"
                    selected={isSelected(game.id, PickType.ATS_HOME)}
                    locked={isLocked}
                    onClick={() => onToggle(game.id, PickType.ATS_HOME)}
                 />
              </div>
           </div>

           {/* Total */}
           <div className="flex flex-col">
              <span className="text-center text-[10px] uppercase tracking-wider text-slate-400 mb-1 font-bold">Total <span className="text-slate-300">|</span> {game.total}</span>
              <div className="flex w-full shadow-sm rounded-md">
                 <PickButton 
                    label="Over"
                    subLabel={`O ${game.total}`}
                    side="left"
                    selected={isSelected(game.id, PickType.OU_OVER)}
                    locked={isLocked}
                    onClick={() => onToggle(game.id, PickType.OU_OVER)}
                 />
                 <PickButton 
                    label="Under"
                    subLabel={`U ${game.total}`}
                    side="right"
                    selected={isSelected(game.id, PickType.OU_UNDER)}
                    locked={isLocked}
                    onClick={() => onToggle(game.id, PickType.OU_UNDER)}
                 />
              </div>
           </div>

           {/* Moneyline */}
           <div className="flex flex-col">
              <span className="text-center text-[10px] uppercase tracking-wider text-slate-400 mb-1 font-bold">Moneyline</span>
              <div className="flex w-full shadow-sm rounded-md">
                 <PickButton 
                    label={away.abbrev}
                    subLabel={formatML(game.awayMl).toString()}
                    side="left"
                    selected={isSelected(game.id, PickType.ML_AWAY)}
                    locked={isLocked}
                    onClick={() => onToggle(game.id, PickType.ML_AWAY)}
                 />
                 <PickButton 
                    label={home.abbrev}
                    subLabel={formatML(game.homeMl).toString()}
                    side="right"
                    selected={isSelected(game.id, PickType.ML_HOME)}
                    locked={isLocked}
                    onClick={() => onToggle(game.id, PickType.ML_HOME)}
                 />
              </div>
           </div>

        </div>
      </div>
    </div>
  );
};