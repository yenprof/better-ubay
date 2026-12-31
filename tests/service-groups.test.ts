import { describe, expect, it } from 'vitest';
import {
  countServicesByOffice,
  groupServicesByAudience,
  groupServicesByOffice,
} from '../src/domain/serviceGroups';
import type { Service } from '../src/domain/schemas';

function makeService(
  id: string,
  officeId: string,
  audience: Service['audience'] = 'public'
): Service {
  return {
    id,
    status: 'draft',
    verification: 'unverified',
    sourceIds: ['fixture-source'],
    lastReviewed: null,
    reviewedBy: null,
    reviewEveryDays: 180,
    supersededBy: null,
    title: id,
    category: 'fixture-category',
    officeId,
    audience,
    whoCanApply: null,
    requirements: null,
    fees: null,
    steps: null,
    processingTime: null,
  };
}

describe('service groups', () => {
  it('counts services per office from the service data', () => {
    const counts = countServicesByOffice([
      makeService('a', 'office-one'),
      makeService('b', 'office-two'),
      makeService('c', 'office-one'),
    ]);

    expect(counts.get('office-one')).toBe(2);
    expect(counts.get('office-two')).toBe(1);
    expect(counts.get('office-empty')).toBeUndefined();
  });

  it('orders audience groups public, staff, then barangay and skips empty groups', () => {
    const groups = groupServicesByAudience([
      makeService('barangay-one', 'office-one', 'barangay'),
      makeService('staff-one', 'office-one', 'staff'),
      makeService('public-one', 'office-one', 'public'),
      makeService('public-two', 'office-two', 'public'),
    ]);

    expect(groups.map(group => group.audience)).toEqual([
      'public',
      'staff',
      'barangay',
    ]);
    expect(groups.map(group => group.services.map(service => service.id))).toEqual([
      ['public-one', 'public-two'],
      ['staff-one'],
      ['barangay-one'],
    ]);
  });

  it('groups visible services by office order, with optional empty offices', () => {
    const services = [
      makeService('one', 'office-b'),
      makeService('two', 'office-a'),
      makeService('three', 'office-b'),
      makeService('extra', 'office-z'),
    ];
    const officeOrder = ['office-empty', 'office-a', 'office-b'];

    const withoutEmpty = groupServicesByOffice(services, officeOrder);
    expect(withoutEmpty.map(group => group.officeId)).toEqual([
      'office-a',
      'office-b',
      'office-z',
    ]);
    expect(withoutEmpty.find(group => group.officeId === 'office-b')?.services.map(service => service.id)).toEqual([
      'one',
      'three',
    ]);

    const withEmpty = groupServicesByOffice(services, officeOrder, {
      includeEmpty: true,
    });
    expect(withEmpty[0]).toEqual({ officeId: 'office-empty', services: [] });
  });
});
