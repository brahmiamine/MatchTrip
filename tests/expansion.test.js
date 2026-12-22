import { describe, expect, it } from 'vitest';
import { seedFixtures } from '../src/data/fixtures.js';
import { newFixtures } from '../src/data/newFixtures.js';
import { getWeekendGroup } from '../src/lib/zoneGroups.js';
import { buildWeekends } from '../src/lib/weekends.js';

describe('calendrier Eredivisie et Bundesliga jusqu’à mars 2027', () => {
  const all = [...seedFixtures, ...newFixtures];
  it('couvre les clubs sélectionnés dans les deux championnats', () => {
    expect(new Set(all.map(x => x.fixture_key)).size).toBe(all.length);
    expect(all.filter(x => x.country === 'Pays-Bas').length).toBeGreaterThan(50);
    expect(all.filter(x => x.country === 'Allemagne').length).toBeGreaterThan(30);
  });
  it('dates et stades retrouvables par clubs', () => {
    expect(all.every(x => x.zone && x.cluster && x.home && x.away && x.source_url && x.date)).toBe(true);
  });
  it('les rencontres allemandes sans horaire gardent leur fenêtre vendredi–lundi', () => {
    const unknown = all.filter(x => x.country === 'Allemagne' && x.provisional);
    expect(unknown.length).toBeGreaterThan(0);
    expect(unknown.every(x => x.time === null && x.date_window_start && x.date_window_end && x.date_window_start <= x.date && x.date <= x.date_window_end)).toBe(true);
    expect(buildWeekends(unknown)).toEqual([]);
    expect(all.filter(x => x.country === 'Allemagne' && x.date.startsWith('2026-12')).every(x => x.time_confirmed)).toBe(true);
  });
  it('Amsterdam se combine avec Alkmaar, Dortmund avec Schalke', () => {
    expect(getWeekendGroup(all.find(x => x.home === 'Ajax'))).toBe('Amsterdam / Alkmaar');
    expect(getWeekendGroup(all.find(x => x.home === 'AZ Alkmaar'))).toBe('Amsterdam / Alkmaar');
    expect(getWeekendGroup(all.find(x => x.home === 'Schalke 04'))).toBe('Dortmund / Schalke');
  });
});
