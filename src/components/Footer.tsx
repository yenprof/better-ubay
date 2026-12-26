import { ExternalLink } from 'lucide-react';
import { Link } from 'react-router';
import { siteConfig } from '../data/siteConfig';

export default function Footer({
  repoUrl = siteConfig.repoUrl,
}: {
  repoUrl?: string | null;
}) {
  const trimmedRepoUrl = repoUrl?.trim();

  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <img src="/better-ubay-mark.svg" alt="" />
          <div>
            <strong>Better Ubay</strong>
            <p>Community information portal · Ubay, Bohol</p>
          </div>
        </div>

        <div className="footer-links">
          <div>
            <strong>Explore</strong>
            <Link to="/services">Services</Link>
            <Link to="/government">Government</Link>
            <Link to="/barangays">Barangays</Link>
            <Link to="/news">News</Link>
            <Link to="/emergency">Emergency contacts</Link>
          </div>
          <div>
            <strong>Accountability</strong>
            <Link to="/transparency">Public records</Link>
            <Link to="/government">Officials</Link>
            <Link to="/about">About this portal</Link>
            <Link to="/sources">Sources</Link>
            <Link to="/corrections">Corrections</Link>
            <Link to="/privacy">Privacy</Link>
            <Link to="/accessibility">Accessibility</Link>
          </div>
        </div>
      </div>
      <div className="footer-base">
        <p className="footer-disclaimer">
          Community-run, unofficial site. Not a government website.
        </p>
        <div className="footer-meta">
          <span>Cost to the people of Ubay: ₱0</span>
          {trimmedRepoUrl ? (
            <a href={trimmedRepoUrl} target="_blank" rel="noreferrer">
              Open source (CC0) on GitHub
              <ExternalLink aria-hidden />
            </a>
          ) : null}
        </div>
      </div>
    </footer>
  );
}
