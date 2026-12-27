import type { Locale } from '../locale';
import { cebCopyReview, cebMessages, type CopyReview } from './ceb';
import { enMessages, type Messages } from './en';
import { validateMessages } from './validate';

validateMessages(enMessages, cebMessages);

export const messagesByLocale: Record<Locale, Messages> = {
  en: enMessages,
  ceb: cebMessages,
};

export function getMessages(locale: Locale): Messages {
  return messagesByLocale[locale];
}

export function isReviewComplete(review: CopyReview): boolean {
  return (
    review.status === 'reviewed' &&
    review.reviewedBy !== null &&
    review.reviewedBy.trim() !== '' &&
    review.reviewedAt !== null &&
    review.reviewedAt.trim() !== ''
  );
}

export function isCebuanoCopyReviewed(): boolean {
  return isReviewComplete(cebCopyReview);
}

export type { CopyReview, Messages };
