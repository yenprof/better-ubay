import { describe, expect, it } from 'vitest';
import {
  cebCopyReview,
  cebMessages,
} from '../src/i18n/messages/ceb';
import { enMessages } from '../src/i18n/messages/en';
import {
  isCebuanoCopyReviewed,
  isReviewComplete,
} from '../src/i18n/messages';
import { validateMessages } from '../src/i18n/messages/validate';

describe('message catalogs', () => {
  it('have matching keys, non-empty values, and matching placeholders', () => {
    expect(() => validateMessages(enMessages, cebMessages)).not.toThrow();
  });

  it('contain Cebuano interface copy instead of English fallback', () => {
    expect(cebMessages.header.services).toBe('Mga serbisyo');
    expect(cebMessages.footer.disclaimer).not.toBe(
      enMessages.footer.disclaimer
    );
    expect(cebMessages.searchPage.noResultsTitle).toBe(
      'Walay resulta nga nakit-an'
    );
  });

  it('keep the exact LGU document disclaimer wording', () => {
    expect(enMessages.documentDetail.copyDisclaimer).toBe(
      'Copy of an LGU document; check with the office for amendments'
    );
  });

  it('keep the expanded Cebuano catalog unreviewed until human approval', () => {
    expect(cebCopyReview).toEqual({
      status: 'unreviewed',
      reviewedBy: null,
      reviewedAt: null,
    });
    expect(isCebuanoCopyReviewed()).toBe(false);
  });

  it('require complete human review metadata before Cebuano is reviewed', () => {
    expect(
      isReviewComplete({
        status: 'unreviewed',
        reviewedBy: null,
        reviewedAt: null,
      })
    ).toBe(false);
    expect(
      isReviewComplete({
        status: 'reviewed',
        reviewedBy: ' ',
        reviewedAt: '2026-12-27',
      })
    ).toBe(false);
    expect(
      isReviewComplete({
        status: 'reviewed',
        reviewedBy: 'Fake Human Reviewer',
        reviewedAt: '2026-12-27',
      })
    ).toBe(true);
    expect(isCebuanoCopyReviewed()).toBe(isReviewComplete(cebCopyReview));
  });

  it('reject missing and extra keys', () => {
    expect(() =>
      validateMessages({ page: { title: 'Title' } }, { page: {} })
    ).toThrow(/missing keys: page\.title/);
    expect(() =>
      validateMessages(
        { page: { title: 'Title' } },
        { page: { title: 'Title', extra: 'Extra' } }
      )
    ).toThrow(/extra keys: page\.extra/);
  });

  it('reject empty messages', () => {
    expect(() =>
      validateMessages({ title: 'Title' }, { title: '   ' })
    ).toThrow(/empty messages: ceb:title/);
  });

  it('reject translated messages with mismatched placeholders', () => {
    expect(() =>
      validateMessages(
        { result: '{count} results for “{query}”.' },
        { result: '{count} ka resulta para sa “{search}”.' }
      )
    ).toThrow(/placeholder mismatches: result/);
    expect(() =>
      validateMessages(
        { result: '{count} results for “{query}”.' },
        { result: '{count} ka resulta para sa “{query}”.' }
      )
    ).not.toThrow();
  });
});
