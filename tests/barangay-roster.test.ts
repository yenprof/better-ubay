import { describe, expect, it } from 'vitest';
import { loadCivicContent } from '../src/data/loaders';

describe('published Ubay barangay roster', () => {
  it('publishes all 44 barangays with PSGC codes and one Punong Barangay each', async () => {
    const content = await loadCivicContent();
    const barangays = content.barangays.filter(
      barangay => barangay.status === 'published'
    );
    const captains = content.officials.filter(
      official => official.barangayId !== null
    );
    const barangayIds = new Set(barangays.map(barangay => barangay.id));

    expect(barangays).toHaveLength(44);
    expect(captains).toHaveLength(44);
    expect(new Set(captains.map(captain => captain.barangayId)).size).toBe(44);

    for (const barangay of barangays) {
      expect(barangay).toMatchObject({
        status: 'published',
        verification: 'unverified',
        reviewedBy: 'yenprof',
        reviewEveryDays: 180,
        municipality: 'Ubay',
      });
      expect(barangay.sourceIds).toContain('psa-psgc-ubay-barangays');
      expect(barangay.psgcCode).toMatch(/^0701246\d{3}$/);
      expect(barangay.lastReviewed).toMatch(/^2026-12-27T/);
    }

    for (const captain of captains) {
      expect(barangayIds.has(captain.barangayId ?? '')).toBe(true);
      expect(captain).toMatchObject({
        status: 'published',
        verification: 'official',
        sourceIds: ['dilg-barangay-officials-directory'],
        reviewedBy: 'yenprof',
        reviewEveryDays: 180,
        officeId: null,
        position: 'Punong Barangay',
        termStart: null,
        termEnd: null,
        termText: '2023 - 2028',
        holdover: true,
      });
      expect(captain.lastReviewed).toMatch(/^2026-12-27T/);
    }

    expect(
      captains.find(captain => captain.barangayId === 'bongbong')?.name
    ).toBe('Amora, Franciso Boybanting');
    expect(
      captains.find(captain => captain.barangayId === 'juagdan')?.name
    ).toBe('Sarabosing, Benjamen Jr. Boybanting');
    expect(
      captains.find(captain => captain.barangayId === 'casate')?.name
    ).toBe('Bayotlang, Laureto Jr. Valmoria');

    expect(captains.filter(captain => captain.phone !== null)).toHaveLength(11);
    expect(
      captains.find(captain => captain.barangayId === 'benliw')?.phone
    ).toBe('0950 021 5433');
    expect(
      captains.find(captain => captain.barangayId === 'governor-boyles')?.phone
    ).toBe('0946 369 8411');
    expect(
      captains.find(captain => captain.barangayId === 'achila')?.phone
    ).toBeNull();
    expect(
      captains.some(
        captain => captain.phone === '0' || captain.phone === 'N/A'
      )
    ).toBe(false);

    const municipalOfficials = content.officials.filter(
      official => official.barangayId === null
    );
    expect(municipalOfficials).toHaveLength(15);
    expect(
      municipalOfficials.filter(official => official.status === 'published')
    ).toHaveLength(12);
    expect(
      municipalOfficials.filter(official => official.status === 'archived')
    ).toHaveLength(3);
    expect(
      municipalOfficials
        .map(official => official.termText)
        .filter((termText): termText is string => termText !== null)
        .sort()
    ).toEqual(['2023 - 2028', '2025 - 2028']);
    expect(municipalOfficials.every(official => official.phone === null)).toBe(
      true
    );

    expect(
      municipalOfficials.find(
        official => official.id === 'sb-member-mansueto-diangco'
      )
    ).toMatchObject({
      status: 'published',
      position: 'SB Member',
      termStart: '2026-07-23',
      termEnd: '2028-06-30',
      sourceIds: ['ubay-2026-sb-roster'],
      reviewedBy: 'yenprof',
      lastReviewed: '2026-12-29T12:00:00.000Z',
    });
    expect(
      municipalOfficials.find(
        official =>
          official.id === 'ex-officio-sb-member-renildo-mendez-valleser'
      )
    ).toMatchObject({
      status: 'published',
      position: 'Association of Barangay Councils (ABC) President',
      termStart: null,
      termEnd: null,
      termText: '2025 - 2028',
      sourceIds: [
        'ubay-2026-sb-roster',
        'ubay-municipality-facebook-renildo-valleser-2027',
      ],
      reviewedBy: 'yenprof',
    });
    expect(
      municipalOfficials.find(
        official =>
          official.id === 'ex-officio-sb-member-john-phillip-s-nebria'
      )
    ).toMatchObject({
      status: 'published',
      position: 'Municipal Federation of Sangguniang Kabataan President',
      termStart: null,
      termEnd: null,
      termText: '2023 - 2028',
      sourceIds: ['ubay-2026-sb-roster', 'ubay-sk-federation-facebook-2027'],
      reviewedBy: 'yenprof',
    });
  });
});
