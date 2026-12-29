import { describe, expect, it } from 'vitest';
import { publicDocumentFileUrl } from '../src/domain/documentFiles';

describe('publicDocumentFileUrl', () => {
  it('maps files under public/ to root-relative served paths', () => {
    expect(
      publicDocumentFileUrl('public/documents/ubay-citizens-charter.pdf')
    ).toBe('/documents/ubay-citizens-charter.pdf');
    expect(publicDocumentFileUrl('public\\documents\\ubay-revenue-code-2022.pdf'))
      .toBe('/documents/ubay-revenue-code-2022.pdf');
    expect(publicDocumentFileUrl('./public/documents/example.pdf')).toBe(
      '/documents/example.pdf'
    );
  });

  it('keeps root-relative paths and rejects non-public local paths', () => {
    expect(publicDocumentFileUrl('/documents/example.pdf')).toBe(
      '/documents/example.pdf'
    );
    expect(publicDocumentFileUrl('content/documents/example.pdf')).toBeNull();
    expect(publicDocumentFileUrl(null)).toBeNull();
  });
});
