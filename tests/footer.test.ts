import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import Footer from '../src/components/Footer';
import { siteConfig } from '../src/data/siteConfig';

function renderFooter(repoUrl?: string | null, pathname = '/') {
  return renderToStaticMarkup(
    createElement(
      MemoryRouter,
      { initialEntries: [pathname] },
      createElement(Footer, repoUrl === undefined ? {} : { repoUrl })
    )
  );
}

describe('Footer', () => {
  it('shows municipal contacts, correction contact, license, and repository link', () => {
    const html = renderFooter();

    expect(html.indexOf('class="footer-brand-heading"')).toBeLessThan(
      html.indexOf('class="footer-municipal-contact"')
    );
    expect(html).not.toContain(
      'Community-run, unofficial site; not a government website.'
    );
    expect(html).not.toContain('Public records link to sources where available.');
    expect(html).toContain('Cost to the people of Ubay:');
    expect(html).toContain('class="footer-cost-value">₱0</strong>');
    expect(html).toContain('© 2027 Better Ubay contributors');
    expect(html).toContain('Website code is MIT-licensed');
    expect(html).toContain(siteConfig.municipalAddress);
    expect(html).toContain('Municipality contact information');
    expect(html.indexOf('Municipality contact information')).toBeLessThan(
      html.indexOf(`href="mailto:${siteConfig.municipalEmail}"`)
    );
    expect(html).toContain(
      `href="mailto:${siteConfig.municipalEmail}"`
    );
    expect(html).toContain(
      `href="${siteConfig.officialFacebookUrl}"`
    );
    expect(html).toContain('Official LGU Facebook Page');
    expect(html).toContain(
      `href="mailto:${siteConfig.correctionsEmail}"`
    );
    expect(siteConfig.repoUrl).toBe('https://github.com/yenprof/better-ubay');
    expect(html).toContain(`href="${siteConfig.repoUrl}"`);
    expect(html).toContain('target="_blank"');
    expect(html).toContain('rel="noreferrer"');
    expect(html).toContain('Contribute code to Better Ubay on GitHub');
    expect(html).toContain('href="/feedback-and-complaints"');
    expect(html.indexOf('Cost to the people of Ubay:')).toBeLessThan(
      html.indexOf('class="footer-cost-value">₱0</strong>')
    );
    expect(html.indexOf('class="footer-cost-value">₱0</strong>')).toBeLessThan(
      html.indexOf(`href="mailto:${siteConfig.correctionsEmail}"`)
    );
    expect(
      html.indexOf(`href="mailto:${siteConfig.correctionsEmail}"`)
    ).toBeLessThan(html.indexOf(`href="${siteConfig.repoUrl}"`));
  });

  it('hides the repository link when the repo URL is unset', () => {
    const html = renderFooter(null);

    expect(html).not.toContain('Contribute code to Better Ubay on GitHub');
    expect(html).not.toContain('github.com');
    expect(html).toContain('Cost to the people of Ubay:');
    expect(html).toContain('class="footer-cost-value">₱0</strong>');
  });

  it('hides the repository link when the repo URL is blank', () => {
    const html = renderFooter('   ');

    expect(html).not.toContain('Contribute code to Better Ubay on GitHub');
    expect(html).toContain('Cost to the people of Ubay:');
    expect(html).toContain('class="footer-cost-value">₱0</strong>');
  });

  it('prefixes internal links under /ceb and translates footer copy', () => {
    const html = renderFooter(undefined, '/ceb');

    expect(html).toContain('href="/ceb/services"');
    expect(html).toContain('href="/ceb/government"');
    expect(html).toContain('href="/ceb/transparency"');
    expect(html).toContain('href="/ceb/corrections"');
    expect(html).toContain('href="/ceb/feedback-and-complaints"');
    expect(html).not.toContain('href="/services"');
    expect(html).not.toContain(
      'Portal nga gipadagan sa komunidad ug dili opisyal; dili kini website sa gobyerno.'
    );
    expect(html).toContain('Portal sa impormasyon sa komunidad · Ubay, Bohol');
    expect(html).toContain('Gasto sa katawhan sa Ubay:');
    expect(html).toContain('class="footer-cost-value">₱0</strong>');
    expect(html).toContain('Motampo sa code sa Better Ubay sa GitHub');
    expect(html).not.toContain('language-switcher');
  });
});
