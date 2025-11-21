import { Game, GameStatus, Team, User, Week, WeekStatus } from './types';

// --- TEAMS DATA ---
export const TEAMS: Record<string, Team> = {
  // SEC
  'BAMA': { id: 'BAMA', name: 'Alabama', abbrev: 'ALA', logo: '🐘', color: 'bg-red-800', conference: 'SEC' },
  'UGA': { id: 'UGA', name: 'Georgia', abbrev: 'UGA', logo: '🐶', color: 'bg-red-600', conference: 'SEC' },
  'TEX': { id: 'TEX', name: 'Texas', abbrev: 'TEX', logo: '🐂', color: 'bg-orange-600', conference: 'SEC' },
  'OU': { id: 'OU', name: 'Oklahoma', abbrev: 'OKL', logo: '🐎', color: 'bg-red-700', conference: 'SEC' },
  'LSU': { id: 'LSU', name: 'LSU', abbrev: 'LSU', logo: '🐯', color: 'bg-purple-700 text-yellow-400', conference: 'SEC' },
  'TENN': { id: 'TENN', name: 'Tennessee', abbrev: 'TENN', logo: '🍊', color: 'bg-orange-500', conference: 'SEC' },
  'MISS': { id: 'MISS', name: 'Ole Miss', abbrev: 'MISS', logo: '🦈', color: 'bg-blue-700', conference: 'SEC' },
  'MIZZ': { id: 'MIZZ', name: 'Missouri', abbrev: 'MIZZ', logo: '🐯', color: 'bg-yellow-500 text-black', conference: 'SEC' },
  'AUB': { id: 'AUB', name: 'Auburn', abbrev: 'AUB', logo: '🦅', color: 'bg-blue-900', conference: 'SEC' },
  'TAM': { id: 'TAM', name: 'Texas A&M', abbrev: 'A&M', logo: '👍', color: 'bg-red-900', conference: 'SEC' },
  'FLA': { id: 'FLA', name: 'Florida', abbrev: 'FLA', logo: '🐊', color: 'bg-blue-600', conference: 'SEC' },
  'SC': { id: 'SC', name: 'South Carolina', abbrev: 'SC', logo: '🐔', color: 'bg-red-800', conference: 'SEC' },
  'UK': { id: 'UK', name: 'Kentucky', abbrev: 'UK', logo: '🐱', color: 'bg-blue-800', conference: 'SEC' },
  'ARK': { id: 'ARK', name: 'Arkansas', abbrev: 'ARK', logo: '🐗', color: 'bg-red-700', conference: 'SEC' },
  'MSST': { id: 'MSST', name: 'Miss State', abbrev: 'MSST', logo: '🐶', color: 'bg-red-900', conference: 'SEC' },
  'VAN': { id: 'VAN', name: 'Vanderbilt', abbrev: 'VAN', logo: '⚓', color: 'bg-black text-yellow-500', conference: 'SEC' },

  // BIG TEN
  'OSU': { id: 'OSU', name: 'Ohio State', abbrev: 'OSU', logo: '🌰', color: 'bg-gray-200 text-red-700', conference: 'B10' },
  'MICH': { id: 'MICH', name: 'Michigan', abbrev: 'MICH', logo: '🐺', color: 'bg-blue-800', conference: 'B10' },
  'PSU': { id: 'PSU', name: 'Penn State', abbrev: 'PSU', logo: '🦁', color: 'bg-blue-900', conference: 'B10' },
  'ORE': { id: 'ORE', name: 'Oregon', abbrev: 'ORE', logo: '🦆', color: 'bg-green-500 text-yellow-300', conference: 'B10' },
  'WASH': { id: 'WASH', name: 'Washington', abbrev: 'WASH', logo: '🐕', color: 'bg-purple-800', conference: 'B10' },
  'USC': { id: 'USC', name: 'USC', abbrev: 'USC', logo: '⚔️', color: 'bg-red-700', conference: 'B10' },
  'UCLA': { id: 'UCLA', name: 'UCLA', abbrev: 'UCLA', logo: '🐻', color: 'bg-blue-400', conference: 'B10' },
  'WIS': { id: 'WIS', name: 'Wisconsin', abbrev: 'WIS', logo: '🦡', color: 'bg-red-600', conference: 'B10' },
  'IOWA': { id: 'IOWA', name: 'Iowa', abbrev: 'IOWA', logo: '🦅', color: 'bg-black text-yellow-400', conference: 'B10' },
  'NEB': { id: 'NEB', name: 'Nebraska', abbrev: 'NEB', logo: '🌽', color: 'bg-red-700', conference: 'B10' },
  'MSU': { id: 'MSU', name: 'Michigan St', abbrev: 'MSU', logo: '⚔️', color: 'bg-green-700', conference: 'B10' },
  'IND': { id: 'IND', name: 'Indiana', abbrev: 'IND', logo: '🔴', color: 'bg-red-700', conference: 'B10' },
  'ILL': { id: 'ILL', name: 'Illinois', abbrev: 'ILL', logo: '🔶', color: 'bg-orange-600', conference: 'B10' },
  'MINN': { id: 'MINN', name: 'Minnesota', abbrev: 'MINN', logo: '🐿️', color: 'bg-red-800', conference: 'B10' },

  // ACC
  'FSU': { id: 'FSU', name: 'Florida State', abbrev: 'FSU', logo: '🍢', color: 'bg-red-900', conference: 'ACC' },
  'CLEM': { id: 'CLEM', name: 'Clemson', abbrev: 'CLEM', logo: '🐯', color: 'bg-orange-500', conference: 'ACC' },
  'MIA': { id: 'MIA', name: 'Miami', abbrev: 'MIA', logo: '🌪️', color: 'bg-green-700', conference: 'ACC' },
  'LOU': { id: 'LOU', name: 'Louisville', abbrev: 'LOU', logo: '🐦', color: 'bg-red-600', conference: 'ACC' },
  'UNC': { id: 'UNC', name: 'N. Carolina', abbrev: 'UNC', logo: '🐏', color: 'bg-blue-300', conference: 'ACC' },
  'NCSU': { id: 'NCSU', name: 'NC State', abbrev: 'NCSU', logo: '🐺', color: 'bg-red-700', conference: 'ACC' },
  'VT': { id: 'VT', name: 'Virginia Tech', abbrev: 'VT', logo: '🦃', color: 'bg-red-900', conference: 'ACC' },
  'GT': { id: 'GT', name: 'Georgia Tech', abbrev: 'GT', logo: '🐝', color: 'bg-yellow-500', conference: 'ACC' },
  'SMU': { id: 'SMU', name: 'SMU', abbrev: 'SMU', logo: '🐎', color: 'bg-red-600', conference: 'ACC' },
  'CAL': { id: 'CAL', name: 'Cal', abbrev: 'CAL', logo: '🐻', color: 'bg-blue-800 text-yellow-400', conference: 'ACC' },
  'STAN': { id: 'STAN', name: 'Stanford', abbrev: 'STAN', logo: '🌲', color: 'bg-red-800', conference: 'ACC' },
  'SYR': { id: 'SYR', name: 'Syracuse', abbrev: 'SYR', logo: '🍊', color: 'bg-orange-600', conference: 'ACC' },

  // BIG 12
  'OKST': { id: 'OKST', name: 'Oklahoma St', abbrev: 'OKST', logo: '🤠', color: 'bg-orange-500', conference: 'B12' },
  'KSU': { id: 'KSU', name: 'Kansas State', abbrev: 'KSU', logo: '🐱', color: 'bg-purple-800', conference: 'B12' },
  'UTAH': { id: 'UTAH', name: 'Utah', abbrev: 'UTAH', logo: '🦅', color: 'bg-red-700', conference: 'B12' },
  'ARIZ': { id: 'ARIZ', name: 'Arizona', abbrev: 'ARIZ', logo: '🌵', color: 'bg-red-600 text-blue-900', conference: 'B12' },
  'ASU': { id: 'ASU', name: 'Arizona St', abbrev: 'ASU', logo: '☀️', color: 'bg-red-800', conference: 'B12' },
  'COLO': { id: 'COLO', name: 'Colorado', abbrev: 'COLO', logo: '🦬', color: 'bg-black text-yellow-500', conference: 'B12' },
  'BYU': { id: 'BYU', name: 'BYU', abbrev: 'BYU', logo: '🐆', color: 'bg-blue-700', conference: 'B12' },
  'TTU': { id: 'TTU', name: 'Texas Tech', abbrev: 'TTU', logo: '🔫', color: 'bg-red-700', conference: 'B12' },
  'BAY': { id: 'BAY', name: 'Baylor', abbrev: 'BAY', logo: '🐻', color: 'bg-green-800', conference: 'B12' },
  'TCU': { id: 'TCU', name: 'TCU', abbrev: 'TCU', logo: '🐸', color: 'bg-purple-800', conference: 'B12' },
  'WVU': { id: 'WVU', name: 'West Virginia', abbrev: 'WVU', logo: '🧗', color: 'bg-blue-800 text-yellow-400', conference: 'B12' },
  'UCF': { id: 'UCF', name: 'UCF', abbrev: 'UCF', logo: '⚔️', color: 'bg-black text-yellow-500', conference: 'B12' },

  // INDEPENDENT / G5 NOTABLES
  'ND': { id: 'ND', name: 'Notre Dame', abbrev: 'ND', logo: '🍀', color: 'bg-yellow-600', conference: 'IND' },
  'BOIS': { id: 'BOIS', name: 'Boise State', abbrev: 'BOIS', logo: '🐴', color: 'bg-blue-600 text-orange-500', conference: 'MWC' },
  'MEM': { id: 'MEM', name: 'Memphis', abbrev: 'MEM', logo: '🐅', color: 'bg-blue-700', conference: 'AAC' },
  'TUL': { id: 'TUL', name: 'Tulane', abbrev: 'TUL', logo: '🌊', color: 'bg-green-600', conference: 'AAC' },
  'LIB': { id: 'LIB', name: 'Liberty', abbrev: 'LIB', logo: '🦅', color: 'bg-red-700', conference: 'CUSA' },
  'APP': { id: 'APP', name: 'App State', abbrev: 'APP', logo: '⛰️', color: 'bg-black text-yellow-400', conference: 'SBC' },
};

// --- USERS ---
export const MOCK_USERS: User[] = [
  { id: 'user1', name: 'Commish Dave', email: 'dave@pool.com', isAdmin: true, avatar: '👨🏻' },
  { id: 'user2', name: 'Sarah Smith', email: 'sarah@pool.com', isAdmin: false, avatar: '👩🏼' },
  { id: 'user3', name: 'Mike "The Lock"', email: 'mike@pool.com', isAdmin: false, avatar: '🧔🏻‍♂️' },
  { id: 'user4', name: 'Big Al', email: 'al@pool.com', isAdmin: false, avatar: '👴🏻' },
  { id: 'user5', name: 'Jenny G', email: 'jen@pool.com', isAdmin: false, avatar: '👩🏽' },
];

// --- WEEKS ---
const generateWeeks = (): Week[] => {
  const weeks: Week[] = [];
  // Week 1 starts Aug 30, 2025
  const startDate = new Date('2025-08-30T12:00:00Z');
  
  for (let i = 1; i <= 14; i++) {
    const deadline = new Date(startDate);
    deadline.setDate(startDate.getDate() + (i - 1) * 7);
    
    let status = WeekStatus.SCORED;
    if (i === 14) status = WeekStatus.OPEN;
    
    weeks.push({
      id: i,
      label: i === 14 ? 'Week 14 (Rivalry)' : `Week ${i}`,
      status: status,
      deadline: deadline.toISOString(), 
    });
  }
  return weeks;
};

export const MOCK_WEEKS: Week[] = generateWeeks();

// --- SCHEDULE GENERATOR ---

// Helper to get random item
const getRandom = <T>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
const getRandomInt = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;

const generateSeasonSchedule = (): Game[] => {
  const allGames: Game[] = [];
  const teamIds = Object.keys(TEAMS);
  
  // Generate schedule for weeks 1-14
  for (let week = 1; week <= 14; week++) {
    
    // Specific logic for Week 14 (Rivalry Week) to ensure specific matchups exist
    // We will pull these teams out of the pool so they don't get scheduled twice
    const week14Matchups = [
      { home: 'OSU', away: 'MICH' },
      { home: 'BAMA', away: 'AUB' },
      { home: 'FSU', away: 'FLA' },
      { home: 'UGA', away: 'GT' },
      { home: 'CLEM', away: 'SC' },
      { home: 'USC', away: 'ND' },
      { home: 'MISS', away: 'MSST' }, // Egg Bowl
      { home: 'ARIZ', away: 'ASU' }, // Territorial Cup
      { home: 'ORE', away: 'WASH' },
      { home: 'UNC', away: 'NCSU' },
      { home: 'VT', away: 'UVA' }, // UVA not in list, skip or add. Let's allow random if missing.
      { home: 'TAM', away: 'TEX' },
      { home: 'COLO', away: 'UTAH' }, // Rumble in Rockies
      { home: 'OKST', away: 'OU' }, // Bedlam (if still played in this reality)
    ];

    let availableTeams = [...teamIds];
    
    // If Week 14, force rivalry matchups first
    if (week === 14) {
      week14Matchups.forEach(matchup => {
        if (availableTeams.includes(matchup.home) && availableTeams.includes(matchup.away)) {
          // Remove from pool
          availableTeams = availableTeams.filter(t => t !== matchup.home && t !== matchup.away);
          
          // Create Game
          allGames.push(createGame(week, matchup.home, matchup.away, true));
        }
      });
    }

    // Randomly pair remaining teams
    // Shuffle available teams
    availableTeams.sort(() => Math.random() - 0.5);
    
    while (availableTeams.length >= 2) {
      const home = availableTeams.pop()!;
      const away = availableTeams.pop()!;
      const isWeek14 = week === 14;
      allGames.push(createGame(week, home, away, isWeek14));
    }
  }

  return allGames;
};

const createGame = (weekId: number, homeId: string, awayId: string, isScheduled: boolean): Game => {
  // Generate realistic-ish spread
  // -21 to +21
  const spreadRaw = getRandomInt(-42, 42) * 0.5; 
  const spread = spreadRaw === 0 ? -0.5 : spreadRaw; // Avoid 0 spread for simplicity
  
  // Calculate Moneyline based on spread roughly
  // This is an approximation. 
  // Spread -3 => -150 ML. Spread -7 => -280 ML. Spread -10 => -400.
  // Using a simple exponential curve approximation for demo.
  let homeMl = 0;
  let awayMl = 0;
  
  const spreadMag = Math.abs(spread);
  const favoriteMl = Math.round(100 + (spreadMag * 30) + (spreadMag * spreadMag * 1.5));
  
  if (spread < 0) {
    // Home favored
    homeMl = -favoriteMl;
    awayMl = Math.round(favoriteMl * 0.8); // Underdog pays slightly less than fair usually (vig)
    if (awayMl < 100) awayMl = 100; // Min
  } else {
    // Away favored
    awayMl = -favoriteMl;
    homeMl = Math.round(favoriteMl * 0.8);
    if (homeMl < 100) homeMl = 100;
  }

  const total = getRandomInt(42, 70) + 0.5;

  // Time
  const baseDate = new Date('2025-08-30T12:00:00Z');
  baseDate.setDate(baseDate.getDate() + (weekId - 1) * 7);
  
  // Randomize time slots (Noon, 3:30, 7:30)
  const hours = getRandom([12, 15, 19]);
  const minutes = hours === 15 ? 30 : (hours === 19 ? 30 : 0);
  baseDate.setHours(hours, minutes, 0);

  // Determine status and score
  let status = GameStatus.SCHEDULED;
  let homeScore: number | undefined = undefined;
  let awayScore: number | undefined = undefined;

  // If not scheduled (Week 1-13), it's FINAL
  if (!isScheduled) {
    status = GameStatus.FINAL;
    // Generate scores that vaguely correlate with spread but allow upsets
    const baseScore = 24;
    const spreadImpact = Math.floor(spread * -1); // If spread -7, home expected +7 points
    
    // Add randomness
    const homeRand = getRandomInt(-14, 14);
    const awayRand = getRandomInt(-14, 14);
    
    homeScore = Math.max(0, baseScore + (spreadImpact / 2) + homeRand);
    awayScore = Math.max(0, baseScore - (spreadImpact / 2) + awayRand);
    
    // Prevent ties
    if (homeScore === awayScore) homeScore += 3;
  }

  // Mock Location & Weather
  const homeTeam = TEAMS[homeId];
  const stadium = homeTeam ? `${homeTeam.name} Stadium` : 'University Stadium';
  const city = 'College Town, USA';
  const location = `${stadium}, ${city}`;
  
  const weatherOptions = [
      'Sunny, 82°F', 'Clear, 65°F', 'Partly Cloudy, 70°F', 
      'Overcast, 58°F', 'Rain, 55°F', 'Snow, 28°F', 
      'Indoors (Dome)', 'Night, Clear 60°F'
  ];
  const weather = weatherOptions[Math.floor(Math.random() * weatherOptions.length)];

  return {
    id: `w${weekId}-${homeId}-${awayId}`,
    weekId,
    homeTeamId: homeId,
    awayTeamId: awayId,
    startTime: baseDate.toISOString(),
    status,
    spread,
    total,
    homeMl,
    awayMl,
    homeScore,
    awayScore,
    location,
    weather
  };
};

export const INITIAL_GAMES: Game[] = generateSeasonSchedule();