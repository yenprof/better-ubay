import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import LanguageSwitcher, {
  LanguageSwitcherLinks,
} from '../src/components/LanguageSwitcher';

function render(element: React.ReactElement, pathname = '/about') {
  return renderToStaticMarkup(
    createElement(
      MemoryRouter,
      { initialEntries: [pathname] },
      element
    )
  );
}

describe('LanguageSwitcher', () => {
  it('shows the language switcher after human review', () => {
    const html = render(createElement(LanguageSwitcher));

    expect(html).toContain('class="language-switcher"');
    expect(html).not.toContain('Draft - not reviewed');
  });

  it('labels Cebuano as an unreviewed draft in local review mode', () => {
    const html = render(
      createElement(LanguageSwitcherLinks, { draft: true })
    );

    expect(html).toContain('Cebuano - draft, not reviewed');
    expect(html).toContain('Draft - not reviewed');
  });

  it('links between equivalent pages and preserves query strings and hashes', () => {
    const english = render(
      createElement(LanguageSwitcherLinks),
      '/about?tab=1#main'
    );

    expect(english).toContain('aria-label="Language"');
    expect(english).toContain('href="/about?tab=1#main"');
    expect(english).toContain('href="/ceb/about?tab=1#main"');
    expect(english).toContain('hrefLang="en"');
    expect(english).toContain('hrefLang="ceb"');
    expect(english).toContain('aria-current="page"');

    const cebuano = render(
      createElement(LanguageSwitcherLinks),
      '/ceb/about?tab=1#main'
    );

    expect(cebuano).toContain('aria-label="Pinulongan"');
    expect(cebuano).toContain('href="/about?tab=1#main"');
    expect(cebuano).toContain('href="/ceb/about?tab=1#main"');
  });
});
