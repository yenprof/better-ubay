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
  it('shows the production language switcher without draft labels once Cebuano copy is reviewed', () => {
    const html = render(createElement(LanguageSwitcher));

    expect(html).toContain('class="language-switcher"');
    expect(html).not.toContain('Cebuano - draft, not reviewed');
    expect(html).not.toContain('Draft - not reviewed');
  });

  it('renders the language dropdown with reviewed Cebuano copy', () => {
    const html = render(createElement(LanguageSwitcherLinks));

    expect(html).toContain('class="language-switcher"');
    expect(html).toContain('class="language-trigger"');
    expect(html).toContain('aria-expanded="false"');
    expect(html).not.toContain('Draft - not reviewed');
  });

  it('labels Cebuano as an unreviewed draft when draft mode is enabled', () => {
    const html = render(
      createElement(LanguageSwitcherLinks, { draft: true })
    );

    expect(html).toContain('Cebuano - draft, not reviewed');
    expect(html).toContain('Draft - not reviewed');
  });

  it('shows the current language and offers the alternate language link preserving query and hash', () => {
    const english = render(
      createElement(LanguageSwitcherLinks),
      '/about?tab=1#main'
    );

    expect(english).toContain('aria-label="Language"');
    expect(english).toContain('<span lang="en">English</span>');
    expect(english).toContain('href="/ceb/about?tab=1#main"');
    expect(english).toContain('hrefLang="ceb"');
    expect(english).toContain('hidden=""');

    const cebuano = render(
      createElement(LanguageSwitcherLinks),
      '/ceb/about?tab=1#main'
    );

    expect(cebuano).toContain('aria-label="Pinulongan"');
    expect(cebuano).toContain('<span lang="ceb">Cebuano</span>');
    expect(cebuano).toContain('href="/about?tab=1#main"');
    expect(cebuano).toContain('hrefLang="en"');
  });
});
