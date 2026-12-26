import { describe, expect, it } from 'vitest';
import { isPublishedRecord } from '../src/data/publishFilter';

describe('isPublishedRecord', () => {
  it('accepts published records with null or unset supersededBy', () => {
    expect(
      isPublishedRecord({ status: 'published', supersededBy: null })
    ).toBe(true);
    expect(isPublishedRecord({ status: 'published' })).toBe(true);
  });

  it('rejects draft, archived, and superseded records', () => {
    expect(
      isPublishedRecord({ status: 'draft', supersededBy: null })
    ).toBe(false);
    expect(
      isPublishedRecord({ status: 'archived', supersededBy: null })
    ).toBe(false);
    expect(
      isPublishedRecord({
        status: 'published',
        supersededBy: 'fake-replacement',
      })
    ).toBe(false);
  });
});
