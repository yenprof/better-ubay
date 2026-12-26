import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import Footer from '../src/components/Footer';
import { siteConfig } from '../src/data/siteConfig';

function renderFooter(repoUrl?: string | null) {
  return renderToStaticMarkup(
    createElement(
      MemoryRouter,
      null,
      createElement(Footer, repoUrl === undefined ? {} : { repoUrl })
    )
  );
}

describe('Footer', () => {
  it('shows the unofficial notice, cost, and configured repository link', () => {
    const html = renderFooter();

    expect(html).toContain(
      'Community-run, unofficial site. Not a government website.'
    );
    expect(html).toContain('Cost to the people of Ubay: ₱0');
    expect(siteConfig.repoUrl).toBe('https://github.com/yenprof/better-ubay');
    expect(html).toContain(`href="${siteConfig.repoUrl}"`);
    expect(html).toContain('target="_blank"');
    expect(html).toContain('rel="noreferrer"');
    expect(html).toContain('Open source (CC0) on GitHub');
  });

  it('hides the repository link when the repo URL is unset', () => {
    const html = renderFooter(null);

    expect(html).not.toContain('Open source (CC0) on GitHub');
    expect(html).not.toContain('github.com');
    expect(html).toContain('Cost to the people of Ubay: ₱0');
  });

  it('hides the repository link when the repo URL is blank', () => {
    const html = renderFooter('   ');

    expect(html).not.toContain('Open source (CC0) on GitHub');
    expect(html).toContain('Cost to the people of Ubay: ₱0');
  });
});
