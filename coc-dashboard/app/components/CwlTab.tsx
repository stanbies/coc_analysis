'use client';

import { useState } from 'react';
import { CwlMatch, CwlRatingRules, CwlSeason, Player } from '../types';
import { isWeak, scoreboard, ScoreboardSort, seasonLabel, shameList } from '../lib/cwl';
import { ATTACK_STYLE } from './ChartParts';
import GameIcon from './GameIcon';
import TabHero, { HeroStat } from './TabHero';

const starWord = (n: number) => `${n} star${n === 1 ? '' : 's'}`;

function attackStyle(match: CwlMatch) {
  if (match.missed) return ATTACK_STYLE.missed;
  if (match.stars === 3) return ATTACK_STYLE.three;
  return match.stars === 2 ? ATTACK_STYLE.two : ATTACK_STYLE.weak;
}

function matchTitle(match: CwlMatch, opponent: string): string {
  const day = `Day ${match.round} vs ${opponent}`;
  if (match.missed) return `${day}: no attack, score ${match.rating?.toFixed(1)}`;
  if (match.stars === null) return `${day}: attack still to come`;
  return `${day}: ${starWord(match.stars)}, ${match.destruction}% on TH${match.targetTownHallLevel}, score ${match.rating?.toFixed(1)}`;
}

const CELL = 'inline-flex w-7 h-7 items-center justify-center rounded-md text-sm font-bold';

// One war day of one player: the stars, a cross for a missed attack, a dot when not in the lineup
function DayCell({ match, opponent }: { match?: CwlMatch; opponent: string }) {
  if (!match) return <span className={`${CELL} text-[#9a998c]`} aria-label="Not in the lineup">·</span>;
  const title = matchTitle(match, opponent);
  if (!match.missed && match.stars === null) {
    return <span className={`${CELL} border-2 border-dashed border-[#9a998c] text-[#6b6a5c]`} title={title} aria-label={title}>?</span>;
  }
  return (
    <span className={CELL} style={attackStyle(match)} title={title} aria-label={title}>
      {match.missed ? '✕' : match.stars}
    </span>
  );
}

function LegendItem({ style, mark, label }: { style: React.CSSProperties; mark: string; label: string }) {
  return (
    <span className="flex items-center gap-1.5">
      <span className="w-4 h-4 rounded-sm text-[10px] font-bold flex items-center justify-center" style={style}>{mark}</span>
      {label}
    </span>
  );
}

interface SectionProps {
  season: CwlSeason;
  rules: CwlRatingRules;
  onPlayerClick: (tag: string) => void;
  isMember: (tag: string) => boolean;
}

function Scoreboard({ season, rules, onPlayerClick, isMember }: SectionProps) {
  const [sort, setSort] = useState<ScoreboardSort>('rating');
  const rows = scoreboard(season, sort);
  const th = 'text-left pt-1 pb-0.5 px-1 sm:px-2 text-[#6b6a5c] text-sm font-medium whitespace-nowrap';

  return (
    <section className="coc-panel-light p-4 md:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
        <div>
          <h2 className="coc-text text-2xl flex items-center gap-2"><GameIcon name="crown" size={28} /> Scoreboard</h2>
          <p className="text-sm mt-1 text-[#6b6a5c]">
            {sort === 'rating'
              ? `Average score per war day, out of 10. A rank needs ${rules.minRatedDays} war days.`
              : 'Total stars, then total destruction'}
          </p>
        </div>
        <div className="flex gap-2" role="group" aria-label="Rank by">
          {([['rating', 'Score'], ['stars', 'Stars']] as const).map(([id, label]) => (
            <button
              key={id}
              type="button"
              aria-pressed={sort === id}
              onClick={() => setSort(id)}
              className={`coc-btn ${sort === id ? 'coc-btn-blue' : ''} px-3 py-1`}
            >
              <span className="coc-text text-sm">{label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-separate border-spacing-y-1.5">
          <thead>
            <tr>
              <th className={th}>#</th>
              <th className={th}>Player</th>
              <th className={th}>Score</th>
              <th className={th}>Stars</th>
              {season.rounds.map(r => (
                <th key={r.round} className={`${th} !text-center !px-1`} title={`vs ${r.opponent}`}>D{r.round}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(({ rank, player }) => (
              <tr
                key={player.tag}
                className={`coc-row ${isMember(player.tag) ? 'cursor-pointer' : ''}`}
                onClick={() => onPlayerClick(player.tag)}
              >
                <td className="py-1.5 px-1 sm:px-2">
                  <span className="coc-text inline-flex w-8 h-8 items-center justify-center rounded-lg bg-[#5d6b80] border-2 border-black/40 text-sm">
                    {rank ?? '–'}
                  </span>
                </td>
                <td className="py-1.5 px-1 sm:px-2 whitespace-nowrap">
                  <p className="coc-text text-sm sm:text-base leading-tight truncate max-w-[6.5rem] sm:max-w-none">{player.name}</p>
                  <p className="text-xs text-[#6b6a5c]">TH{player.townHallLevel}</p>
                </td>
                <td className="py-1.5 px-1 sm:px-2 text-lg font-bold text-[#2d3340]">{player.rating?.toFixed(1) ?? '–'}</td>
                <td className="py-1.5 px-1 sm:px-2 whitespace-nowrap text-[#2d3340]">
                  <span className="inline-flex items-center gap-1"><GameIcon name="star" size={18} /> {player.stars}</span>
                </td>
                {season.rounds.map(r => (
                  <td key={r.round} className="py-1.5 px-1 text-center">
                    <DayCell match={player.matches.find(m => m.round === r.round)} opponent={r.opponent} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#3b3b33]">
        <LegendItem style={ATTACK_STYLE.three} mark="3" label="Three stars" />
        <LegendItem style={ATTACK_STYLE.two} mark="2" label="Two stars" />
        <LegendItem style={ATTACK_STYLE.weak} mark="1" label="One star or none" />
        <LegendItem style={ATTACK_STYLE.missed} mark="✕" label="No attack" />
        <span>· Not in the lineup</span>
      </div>
    </section>
  );
}

function WallOfShame({ season, rules, onPlayerClick, isMember }: SectionProps) {
  const entries = shameList(season, rules.weakStars);
  const opponent = (round: number) => season.rounds.find(r => r.round === round)?.opponent ?? 'unknown clan';

  return (
    <section className="coc-hero coc-hero-wars p-5 md:p-6">
      <div className="flex items-center gap-3 mb-4">
        <GameIcon name="battle" size={44} className="drop-shadow-[0_3px_0_rgba(0,0,0,0.4)]" />
        <div>
          <h2 className="coc-text text-3xl leading-tight">Wall of Shame</h2>
          <p className="coc-text text-sm opacity-95">No attack, or an attack with one star or less</p>
        </div>
      </div>

      {entries.length === 0 ? (
        <p className="coc-parchment px-4 py-3 text-sm">Nobody on the wall. Every attack was used and got at least two stars.</p>
      ) : (
        <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {entries.map(({ player, missed, weak }) => (
            <li
              key={player.tag}
              className={`coc-parchment px-3 py-2.5 ${isMember(player.tag) ? 'cursor-pointer' : ''}`}
              onClick={() => onPlayerClick(player.tag)}
            >
              <p className="font-bold text-[#3a2410] truncate">
                {player.name} <span className="text-xs font-normal text-[#6b4a2a]">TH{player.townHallLevel}</span>
              </p>
              <ul className="mt-1.5 space-y-1">
                {[...missed, ...weak].map(m => (
                  <li key={m.round} className="flex items-start gap-2 text-xs leading-5 text-[#4a2f17]">
                    <span className="inline-flex w-5 h-5 shrink-0 items-center justify-center rounded text-[11px] font-bold"
                          style={attackStyle(m)}>
                      {m.missed ? '✕' : m.stars}
                    </span>
                    <span className="min-w-0 break-words">
                      {m.missed
                        ? <b>No attack</b>
                        : <><b>{starWord(m.stars ?? 0)}</b>, {m.destruction}% on TH{m.targetTownHallLevel}</>}
                      {' '}· day {m.round} vs {opponent(m.round)}
                    </span>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

// Rendered from the scraper's constants, so it always matches the scores
function ScoreRules({ rules }: { rules: CwlRatingRules }) {
  const signed = (n: number) => `${n > 0 ? '+' : ''}${n}`;
  const rows = [
    ...Object.entries(rules.byStars)
      .sort(([a], [b]) => Number(b) - Number(a))
      .map(([stars, score]) => [starWord(Number(stars)), String(score)]),
    ['No attack (no bonuses)', String(rules.missed)],
    ['Two stars with 90% or more', signed(rules.nearThree)],
    [`Higher Town Hall, from ${rules.weakStars + 1} stars`, signed(rules.hitUp)],
    ['Three stars on a lower Town Hall', signed(rules.hitDown)],
    ['Attacked, but never three-starred', signed(rules.held)],
  ];
  return (
    <details className="coc-panel-light p-4 md:p-5">
      <summary className="cursor-pointer text-[#2d3340] font-bold">How is the score calculated?</summary>
      <p className="mt-3 text-sm text-[#3b3b33]">
        Every war day in the lineup gets a score from 1 to 10. Your season score is the average.
      </p>
      <dl className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-sm">
        {rows.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-3 rounded-lg bg-[#e7ecf2] px-3 py-1.5">
            <dt>{label}</dt><dd className="font-bold text-[#2d3340]">{value}</dd>
          </div>
        ))}
      </dl>
    </details>
  );
}

export default function CwlTab({ seasons, rules, players, onPlayerClick }: {
  seasons: CwlSeason[]; // newest first
  rules?: CwlRatingRules;
  players: Player[];
  onPlayerClick: (player: Player) => void;
}) {
  const [selected, setSelected] = useState<string | null>(null);
  const season = seasons.find(s => s.season === selected) ?? seasons[0];

  if (!season || !rules) {
    return (
      <TabHero variant="cwl" icon="cwl" title="Clan War League" subtitle="No seasons yet">
        <p className="coc-text text-sm col-span-full">The scoreboard appears after the next data update.</p>
      </TabHero>
    );
  }

  const matches = season.players.flatMap(p => p.matches);
  const missed = matches.filter(m => m.missed).length;
  const weak = matches.filter(m => isWeak(m, rules.weakStars)).length;
  const attacks = matches.filter(m => m.stars !== null).length;
  const threes = matches.filter(m => m.stars === 3).length;
  // Players who left the clan are still on the board, but have no profile to open
  const member = (tag: string) => players.find(p => p.tag === tag);
  const sectionProps: SectionProps = {
    season,
    rules,
    isMember: tag => member(tag) !== undefined,
    onPlayerClick: tag => {
      const player = member(tag);
      if (player) onPlayerClick(player);
    },
  };

  return (
    <div className="space-y-6">
      {seasons.length > 1 && (
        <div className="flex flex-wrap gap-2 px-1" role="group" aria-label="Season">
          {seasons.map(s => (
            <button
              key={s.season}
              type="button"
              aria-pressed={s.season === season.season}
              onClick={() => setSelected(s.season)}
              className={`coc-btn ${s.season === season.season ? 'coc-btn-gold' : ''} px-4 py-1.5`}
            >
              <span className="coc-text text-sm">{seasonLabel(s.season)}</span>
            </button>
          ))}
        </div>
      )}

      <TabHero
        variant="cwl"
        icon="cwl"
        title={`CWL ${seasonLabel(season.season)}`}
        subtitle={[season.league, !season.finished && 'still running'].filter(Boolean).join(' · ')}
      >
        <HeroStat icon="trophy" label={season.finished ? 'Final place' : 'Current place'} value={`${season.position} of ${season.clans}`} />
        <HeroStat icon="clanWar" label="Record" value={`${season.wins} - ${season.losses} - ${season.draws}`} detail="wins - losses - ties" />
        <HeroStat icon="threeStars" label="Three-star attacks" value={attacks ? `${Math.round((100 * threes) / attacks)}%` : '–'} detail={`${threes} of ${attacks}`} />
        <HeroStat icon="battle" label="Failed attacks" value={missed + weak} detail={`${missed} missed · ${weak} weak`} />
      </TabHero>

      <Scoreboard {...sectionProps} />
      <WallOfShame {...sectionProps} />
      <ScoreRules rules={rules} />
    </div>
  );
}
