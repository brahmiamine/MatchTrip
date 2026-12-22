import { describe, expect, it } from 'vitest';
import { seedFixtures } from '../src/data/fixtures.js';
import { newFixtures } from '../src/data/newFixtures.js';
import { COUNTRY_ORDER } from '../src/constants.js';
const fixtures = [...seedFixtures, ...newFixtures];

describe('catalogue intégré', () => {
  it('311 matchs aux clés uniques, sans match terminé ni match en semaine', () => {
    expect(fixtures).toHaveLength(311);
    expect(new Set(fixtures.map(m => m.fixture_key)).size).toBe(311);
  });
  it.each(['fixture_key', 'country', 'zone', 'league', 'home', 'away', 'date', 'source_url'])('champ %s renseigné', f =>
    expect(fixtures.every(m => typeof m[f] === 'string' && m[f].length > 0)).toBe(true));
  it('dates valides du 22 décembre au 31 mars', () => {
    for (const m of fixtures) {
      expect(m.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(new Date(m.date + 'T00:00:00Z').toISOString().slice(0, 10)).toBe(m.date);
      expect(m.date >= '2026-12-22' && m.date <= '2027-03-31').toBe(true);
    }
  });
  it('aucune zone italienne non localisée', () => {
    expect(fixtures.filter(m => m.zone === 'Autres villes italiennes')).toHaveLength(0);
    expect(fixtures.every(m => m.cluster)).toBe(true);
  });
  it('heures au format HH:MM ou nulles', () => expect(fixtures.every(m => m.time === null || /^([01]\d|2[0-3]):[0-5]\d$/.test(m.time))).toBe(true));
  it('pays connus', () => expect(fixtures.every(m => COUNTRY_ORDER.includes(m.country))).toBe(true));
  it('ne conserve aucun match programmé du lundi au jeudi', () => {
    expect(fixtures.filter(m => [1,2,3,4].includes(new Date(m.date + 'T12:00:00Z').getUTCDay())).map(m => m.fixture_key)).toEqual([]);
  });
  it('conserve la clé des favoris lorsque le coup d’envoi change de date', () => {
    expect(fixtures.find(m => m.fixture_key === '2026-12-06-ado-den-haag-excelsior-rotterdam')).toMatchObject({date:'2027-02-05', time:'21:00', date_confirmed:true, time_confirmed:true});
  });
});
