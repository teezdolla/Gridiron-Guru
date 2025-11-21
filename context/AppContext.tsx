import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Game, Pick, User, Week, PickType, GameStatus, WeekStatus } from '../types';
import { INITIAL_GAMES, MOCK_USERS, MOCK_WEEKS } from '../constants';

interface AppContextType {
  currentUser: User | null;
  login: (userId: string) => void;
  logout: () => void;
  register: (name: string, email: string, avatar: string) => void;
  weeks: Week[];
  games: Game[];
  picks: Pick[];
  users: User[];
  savePicks: (newPicks: Pick[]) => void;
  isAdmin: boolean;
  updateGameScore: (gameId: string, homeScore: number, awayScore: number) => void;
  updateGameLines: (gameId: string, updates: Partial<Game>) => void;
  toggleWeekStatus: (weekId: number, status: WeekStatus) => void;
  calculateLeaderboard: () => { userId: string; points: number; correct: number; weeksPlayed: number }[];
  simulateWeekResults: (weekId: number) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

// Helper to persist state to localStorage
function useStickyState<T>(defaultValue: T, key: string): [T, React.Dispatch<React.SetStateAction<T>>] {
  const [value, setValue] = useState<T>(() => {
    const stickyValue = window.localStorage.getItem(key);
    return stickyValue !== null ? JSON.parse(stickyValue) : defaultValue;
  });

  useEffect(() => {
    window.localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);

  return [value, setValue];
}

// Helper to shuffle array
const shuffle = <T,>(array: T[]): T[] => {
    let currentIndex = array.length,  randomIndex;
    const newArr = [...array];
    while (currentIndex != 0) {
      randomIndex = Math.floor(Math.random() * currentIndex);
      currentIndex--;
      [newArr[currentIndex], newArr[randomIndex]] = [newArr[randomIndex], newArr[currentIndex]];
    }
    return newArr;
};

export const AppProvider = ({ children }: { children?: ReactNode }) => {
  // Persist key app state
  const [currentUser, setCurrentUser] = useStickyState<User | null>(null, 'gg_currentUser');
  const [weeks, setWeeks] = useStickyState<Week[]>(MOCK_WEEKS, 'gg_weeks');
  const [games, setGames] = useStickyState<Game[]>(INITIAL_GAMES, 'gg_games');
  const [picks, setPicks] = useStickyState<Pick[]>([], 'gg_picks');
  const [users, setUsers] = useStickyState<User[]>(MOCK_USERS, 'gg_users');

  // Seed initial history with RANDOM PICKS for past weeks if empty
  useEffect(() => {
    if (picks.length === 0) {
       console.log("Seeding random history...");
       const generatedPicks: Pick[] = [];
       
       // Generate history for Weeks 1-13 (Weeks before current open week 14)
       const pastWeeks = weeks.filter(w => w.id < 14);
       
       users.forEach(user => {
         pastWeeks.forEach(week => {
             const weekGames = games.filter(g => g.weekId === week.id);
             if (weekGames.length < 6) return; // Should have enough games

             // Shuffle games to pick 6 random ones to bet on
             const selectedGames = shuffle(weekGames).slice(0, 6);
             
             // 5 ATS/OU picks
             for(let i=0; i<5; i++) {
                 const game = selectedGames[i];
                 // Random type: 0=ATS_HOME, 1=ATS_AWAY, 2=OVER, 3=UNDER
                 const r = Math.floor(Math.random() * 4);
                 let type = PickType.ATS_HOME;
                 if (r === 1) type = PickType.ATS_AWAY;
                 if (r === 2) type = PickType.OU_OVER;
                 if (r === 3) type = PickType.OU_UNDER;

                 generatedPicks.push({
                     id: Math.random().toString(36).substring(7),
                     userId: user.id,
                     weekId: week.id,
                     gameId: game.id,
                     type,
                     timestamp: new Date().toISOString()
                 });
             }

             // 1 Moneyline pick
             const mlGame = selectedGames[5];
             const mlType = Math.random() > 0.5 ? PickType.ML_HOME : PickType.ML_AWAY;
             generatedPicks.push({
                 id: Math.random().toString(36).substring(7),
                 userId: user.id,
                 weekId: week.id,
                 gameId: mlGame.id,
                 type: mlType,
                 timestamp: new Date().toISOString()
             });
         });
       });
       
       setPicks(generatedPicks);
    }
  }, [picks.length]); 

  const login = (userId: string) => {
    const user = users.find(u => u.id === userId);
    if (user) setCurrentUser(user);
  };

  const logout = () => setCurrentUser(null);

  const register = (name: string, email: string, avatar: string) => {
    const newUser: User = {
        id: Math.random().toString(36).substring(2, 9),
        name,
        email,
        avatar,
        isAdmin: false
    };
    setUsers(prev => [...prev, newUser]);
    setCurrentUser(newUser);
  };

  const savePicks = (newPicks: Pick[]) => {
    if (!currentUser) return;
    
    const weekIdToUpdate = newPicks[0]?.weekId;
    if (!weekIdToUpdate) return;

    setPicks(prev => {
      const otherPicks = prev.filter(p => 
        !(p.userId === currentUser.id && p.weekId === weekIdToUpdate)
      );
      return [...otherPicks, ...newPicks];
    });
  };

  const updateGameScore = (gameId: string, homeScore: number, awayScore: number) => {
    setGames(prev => prev.map(g => 
      g.id === gameId ? { ...g, homeScore, awayScore, status: GameStatus.FINAL } : g
    ));
  };

  const updateGameLines = (gameId: string, updates: Partial<Game>) => {
    setGames(prev => prev.map(g => 
      g.id === gameId ? { ...g, ...updates } : g
    ));
  };

  const toggleWeekStatus = (weekId: number, status: WeekStatus) => {
    setWeeks(prev => prev.map(w => w.id === weekId ? { ...w, status } : w));
  };

  const simulateWeekResults = (weekId: number) => {
    const targetGames = games.filter(g => g.weekId === weekId);
    const updatedGames = targetGames.map(g => {
       // Simple logic to generate score near the spread
       // Spread -7 means home expected to win by 7
       const spreadImpact = Math.floor(g.spread * -1);
       const homeBase = 24 + (spreadImpact / 2);
       const awayBase = 24 - (spreadImpact / 2);
       
       const homeScore = Math.max(0, Math.floor(homeBase + (Math.random() * 28 - 14)));
       const awayScore = Math.max(0, Math.floor(awayBase + (Math.random() * 28 - 14)));
       
       return { ...g, homeScore, awayScore, status: GameStatus.FINAL };
    });

    setGames(prev => prev.map(g => {
        const updated = updatedGames.find(ug => ug.id === g.id);
        return updated || g;
    }));
    
    toggleWeekStatus(weekId, WeekStatus.SCORED);
  };

  const calculateLeaderboard = () => {
    const scores: Record<string, { points: number; correct: number, weeksPlayed: number }> = {};

    users.forEach(u => {
      scores[u.id] = { points: 0, correct: 0, weeksPlayed: 0 };
    });

    // Track weeks per user to count "weeksPlayed"
    const userWeeks: Record<string, Set<number>> = {};
    users.forEach(u => userWeeks[u.id] = new Set());

    picks.forEach(pick => {
      const game = games.find(g => g.id === pick.gameId);
      if (!game || game.status !== GameStatus.FINAL || game.homeScore === undefined || game.awayScore === undefined) return;

      // Mark week played
      if (userWeeks[pick.userId]) userWeeks[pick.userId].add(pick.weekId);

      const { homeScore, awayScore, spread, total, homeMl, awayMl } = game;
      let points = 0;
      let isCorrect = false;

      switch (pick.type) {
        case PickType.ATS_HOME:
          if ((homeScore + spread) > awayScore) isCorrect = true;
          break;
        case PickType.ATS_AWAY:
           if ((homeScore + spread) < awayScore) isCorrect = true;
           break;
        case PickType.OU_OVER:
           if ((homeScore + awayScore) > total) isCorrect = true;
           break;
        case PickType.OU_UNDER:
           if ((homeScore + awayScore) < total) isCorrect = true;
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
        if (pick.type !== PickType.ML_HOME && pick.type !== PickType.ML_AWAY) {
          points = 1;
        }
        if (scores[pick.userId]) {
            scores[pick.userId].points += points;
            scores[pick.userId].correct += 1;
        }
      }
    });

    // Update weeks played count
    Object.keys(userWeeks).forEach(uid => {
        if (scores[uid]) scores[uid].weeksPlayed = userWeeks[uid].size;
    });

    return Object.entries(scores)
      .map(([userId, score]) => ({ userId, ...score }))
      .sort((a, b) => b.points - a.points || b.correct - a.correct);
  };

  return (
    <AppContext.Provider value={{
      currentUser, login, logout, register, weeks, games, picks, users, savePicks, 
      isAdmin: currentUser?.isAdmin || false,
      updateGameScore, updateGameLines, toggleWeekStatus, calculateLeaderboard, simulateWeekResults
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
};