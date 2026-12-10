export interface Player {
  tag: string;
  name: string;
  townHallLevel: number;
  townHallWeaponLevel?: number | null;
  expLevel: number;
  trophies: number;
  bestTrophies: number;
  warStars: number;
  attackWins: number;
  defenseWins: number;
  builderHallLevel?: number;
  builderBaseTrophies?: number;
  bestBuilderBaseTrophies?: number;
  role: string;
  warPreference?: string;
  donations: number;
  donationsReceived: number;
  clanCapitalContributions: number;
  clan?: {
    tag: string;
    name: string;
    clanLevel: number;
    badgeUrls: BadgeUrls;
  };
  league?: League | null;
  leagueTier?: LeagueTier | null;
  builderBaseLeague?: League;
  achievements: Achievement[];
  labels: Label[];
  heroes: HeroTroop[];
  troops: HeroTroop[];
  spells: HeroTroop[];
  heroEquipment: HeroEquipment[];
  rushAnalysis: RushAnalysis;
  warStats: WarStats;
}

export interface HeroTroop {
  name: string;
  level: number;
  maxLevel: number;
}

export interface HeroEquipment {
  name: string;
  level: number;
  maxLevel: number;
  village: string;
}

export interface RushAnalysis {
  isRushed: boolean;
  rushScore: number;
  rushPercentage: number;
  status: string;
  heroScore: number;
  troopScore: number;
  spellScore: number;
  totalMissingHeroLevels: number;
  rushedHeroes: RushedItem[];
  rushedTroops: RushedItem[];
  rushedSpells: RushedItem[];
}

export interface RushedItem {
  name: string;
  current: number;
  target: number;
  missing: number;
}

export interface WarStats {
  totalAttacks: number;
  totalStars: number;
  totalDestruction: number;
  threeStars: number;
  twoStars: number;
  oneStars: number;
  zeroStars: number;
  warsParticipated: number;
}

export interface League {
  id: number;
  name: string;
  iconUrls?: {
    small: string;
    tiny: string;
    medium?: string;
  };
}

// Ranked battles league. The icon sizes the API returns aren't documented,
// so every size is optional; use getLeagueIcon() to pick one.
export interface LeagueTier {
  id: number;
  name: string;
  iconUrls?: {
    tiny?: string;
    small?: string;
    medium?: string;
    large?: string;
  };
}

export interface Label {
  id: number;
  name: string;
  iconUrls: {
    small: string;
    medium: string;
  };
}

export interface Achievement {
  name: string;
  stars: number;
  value: number;
  target: number;
  info: string;
  completionInfo?: string | null;
  village: string;
}

export interface BadgeUrls {
  small: string;
  large: string;
  medium: string;
}

export interface Clan {
  tag: string;
  name: string;
  description: string;
  type: string;
  location?: {
    id: number;
    name: string;
    isCountry: boolean;
    countryCode?: string;
  };
  chatLanguage?: {
    id: number;
    name: string;
    languageCode: string;
  };
  clanLevel: number;
  clanPoints: number;
  clanBuilderBasePoints: number;
  clanCapitalPoints: number;
  capitalLeague?: League;
  requiredTrophies: number;
  warFrequency: string;
  warWinStreak: number;
  warWins: number;
  warTies: number;
  warLosses: number;
  isWarLogPublic: boolean;
  warLeague?: League;
  members: number;
  labels: Label[];
  clanCapital?: {
    capitalHallLevel: number;
    districts: {
      id: number;
      name: string;
      districtHallLevel: number;
    }[];
  };
  badgeUrls: BadgeUrls;
}

export interface WarLogEntry {
  result: string | null; // null for CWL rounds
  endTime: string;
  teamSize: number;
  attacksPerMember: number;
  clan: {
    tag: string;
    name: string;
    stars: number;
    destructionPercentage: number;
    expEarned: number;
  };
  opponent: {
    tag: string | null; // null for CWL rounds
    name: string | null;
    stars: number;
    destructionPercentage: number;
  };
}

export interface CurrentWarSide {
  tag: string;
  name: string;
  badgeUrls: BadgeUrls;
  clanLevel: number;
  attacks: number;
  stars: number;
  destructionPercentage: number;
  members: unknown[];
}

export interface CurrentWar {
  state: string; // preparation, inWar or warEnded
  teamSize: number;
  attacksPerMember: number | null;
  preparationStartTime: string;
  startTime: string;
  endTime: string;
  clan: CurrentWarSide;
  opponent: CurrentWarSide;
}

export interface CapitalRaid {
  state: string;
  startTime: string;
  endTime: string;
  capitalTotalLoot: number;
  raidsCompleted: number;
  totalAttacks: number;
  enemyDistrictsDestroyed: number;
  offensiveReward: number;
  defensiveReward: number;
  members: CapitalRaidMember[];
  attackLog: unknown[];
  defenseLog: unknown[];
}

export interface CapitalRaidMember {
  tag: string;
  name: string;
  attacks: number;
  attackLimit: number;
  bonusAttackLimit: number;
  capitalResourcesLooted: number;
}

export interface Statistics {
  thDistribution: Record<string, number>;
  roleDistribution: Record<string, number>;
  leagueDistribution: Record<string, number>;
  rushDistribution: Record<string, number>;
  totalWarStars: number;
  totalDonations: number;
  totalCapitalContributions: number;
  averageTrophies: number;
  rushedCount: number;
  averageRushScore: number;
}

export interface DashboardData {
  lastUpdated: string;
  clan: Clan;
  players: Player[];
  warLog: WarLogEntry[];
  currentWar: CurrentWar | null; // null when the clan isn't in a war
  capitalRaids: CapitalRaid[];
  goldPass: {
    startTime: string;
    endTime: string;
  } | null;
  cwlGroup: unknown | null;
  historicalData: {
    cwlSeasons: Record<string, unknown>;
    lastUpdated: string;
  };
  rushMethod?: RushMethod; // absent in exports from before Oct 2026
  rankedHistory?: RankedWeek[]; // absent in exports from before Nov 2026
  rankedBenchmarks?: Record<string, number>; // Town Hall -> minimum league
  cwlSeasons?: CwlSeason[]; // absent in exports from before 10 Dec 2026
  cwlRatingRules?: CwlRatingRules;
  statistics: Statistics;
}

// The scoring rules from api/rush.py (rush_method()), shown on /rush-score
export interface RushMethod {
  weights: { hero: number; troop: number; spell: number };
  statusThresholds: { maxScore: number; status: string; isRushed: boolean }[];
  severeStatus: string;
  heroSevereMissing: number;
  heroSevereStatus: string;
  excludedHeroes: string[];
  heroCaps: Record<string, Record<string, number>>; // hero -> Town Hall -> max level
  scoredTroopCount: number;
  scoredSpellCount: number;
}

// Weekly ranked league per member, oldest week first (api/ranked.py). Town Hall
// is only known for weeks recorded live; result only once a week is finished.
export interface RankedWeekResult {
  league: number;
  placement: number | null;
  trophies: number | null;
  attacks: number;
  maxAttacks: number | null;
}

export interface RankedWeekPlayer {
  league: number; // 0 unranked, 1-33 Skeleton..Electro, 34-36 Legend
  townHallLevel?: number;
  result?: RankedWeekResult;
}

export interface RankedWeek {
  week: string; // ISO week, e.g. 2026-W44
  start: string; // Monday of that week, YYYY-MM-DD
  // By player tag; members who joined later or left are missing from some weeks
  players: Record<string, RankedWeekPlayer | undefined>;
}

// Clan War League seasons, newest first (api/cwl.py season_export())
export interface CwlMatch {
  round: number;
  missed: boolean; // in the lineup, war over, no attack
  stars: number | null; // null without an attack (missed, or still to come)
  destruction: number | null;
  townHallLevel: number | null;
  targetTownHallLevel: number | null;
  rating: number | null; // score for this war day, 1-10; null while the attack can still come
}

export interface CwlPlayer {
  tag: string;
  name: string;
  townHallLevel: number;
  rank: number | null; // null with too few war days to be ranked
  rating: number | null; // average score over the war days
  stars: number;
  destruction: number; // summed over the attacks
  matches: CwlMatch[]; // only the war days in the lineup
}

export interface CwlSeason {
  season: string; // e.g. 2026-12-01
  finished: boolean;
  league: string | null;
  position: number;
  clans: number;
  wins: number;
  draws: number;
  losses: number;
  rounds: { round: number; opponent: string; state: string; stars: number; opponentStars: number }[];
  players: CwlPlayer[]; // best score first
}

// The rating constants from api/cwl.py (rating_rules())
export interface CwlRatingRules {
  byStars: Record<string, number>;
  missed: number;
  nearThree: number;
  hitUp: number;
  hitDown: number;
  held: number;
  weakStars: number; // this many stars or fewer is a weak attack
  minRatedDays: number;
}
