import { CwlMatch, CwlPlayer, CwlSeason } from '../types';

// "December 2026", in UTC so the pre-rendered page and the browser agree
export function seasonLabel(season: string): string {
  const [year, month] = season.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, 1))
    .toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' });
}

export const isWeak = (match: CwlMatch, weakStars: number) => match.stars !== null && match.stars <= weakStars;

export type ScoreboardSort = 'rating' | 'stars';

// Rank and player, best first. By score the scraper already ranked everyone
// with enough war days; by stars it's the same order as in the recap mail.
export function scoreboard(season: CwlSeason, sort: ScoreboardSort): { rank: number | null; player: CwlPlayer }[] {
  if (sort === 'stars') {
    return [...season.players]
      .sort((a, b) => b.stars - a.stars || b.destruction - a.destruction)
      .map((player, i) => ({ rank: i + 1, player }));
  }
  return [...season.players]
    .sort((a, b) => (a.rank ?? Infinity) - (b.rank ?? Infinity) || (b.rating ?? 0) - (a.rating ?? 0))
    .map(player => ({ rank: player.rank, player }));
}

export interface ShameEntry {
  player: CwlPlayer;
  missed: CwlMatch[];
  weak: CwlMatch[];
}

// Everyone who missed an attack or got a weak one: missed attacks weigh most,
// then the number of weak attacks, then the lowest score
export function shameList(season: CwlSeason, weakStars: number): ShameEntry[] {
  return season.players
    .map(player => ({
      player,
      missed: player.matches.filter(m => m.missed),
      weak: player.matches.filter(m => isWeak(m, weakStars)),
    }))
    .filter(e => e.missed.length + e.weak.length > 0)
    .sort((a, b) =>
      b.missed.length - a.missed.length ||
      b.weak.length - a.weak.length ||
      (a.player.rating ?? 0) - (b.player.rating ?? 0));
}
