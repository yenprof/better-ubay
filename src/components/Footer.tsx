import { Github, Mail } from 'lucide-react';
import { Link } from './RouteTransition';
import { siteConfig } from '../data/siteConfig';
import { useI18n } from '../i18n/useI18n';

export default function Footer({
  repoUrl = siteConfig.repoUrl,
}: {
  repoUrl?: string | null;
}) {
  const trimmedRepoUrl = repoUrl?.trim();
  const { messages, to } = useI18n();

  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <img src="/better-ubay-mark.svg" alt="" />
          <div className="footer-brand-heading">
            <strong>{messages.common.brandName}</strong>
            <p>{messages.footer.tagline}</p>
            <address className="footer-municipal-contact">
              <p className="footer-municipal-address">
                <span className="footer-municipal-contact-label">
                  {messages.footer.municipalAddressLabel}
                </span>
                {siteConfig.municipalAddress}
              </p>
              <p className="footer-municipal-contact-label">
                {messages.footer.municipalEmailLabel}
              </p>
              <div className="footer-municipal-links">
                <a href={`mailto:${siteConfig.municipalEmail}`}>
                  {siteConfig.municipalEmail}
                </a>
                <a
                  href={siteConfig.officialFacebookUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  {messages.notice.officialFacebookPage}
                </a>
              </div>
            </address>
          </div>
        </div>

        <div className="footer-contribution">
          <div className="footer-cost">
            <span className="footer-cost-label">
              {messages.footer.costLabel}
            </span>
            <strong className="footer-cost-value">
              {messages.footer.costAmount}
            </strong>
          </div>
          <a href={`mailto:${siteConfig.correctionsEmail}`}>
            <Mail aria-hidden />
            {messages.footer.correctionsEmail}
          </a>
          {trimmedRepoUrl ? (
            <a href={trimmedRepoUrl} target="_blank" rel="noreferrer">
              <Github aria-hidden />
              {messages.footer.repoLink}
            </a>
          ) : null}
        </div>

        <nav
          className="footer-links"
          aria-label={messages.footer.navigationLabel}
        >
          <div>
            <strong>{messages.footer.explore}</strong>
            <Link to={to('/services')}>{messages.footer.services}</Link>
            <Link to={to('/government')}>{messages.footer.government}</Link>
            <Link to={to('/barangays')}>{messages.footer.barangays}</Link>
            <Link to={to('/news')}>{messages.footer.news}</Link>
            <Link to={to('/emergency')}>
              {messages.footer.emergencyContacts}
            </Link>
          </div>
          <div>
            <strong>{messages.footer.accountability}</strong>
            <Link to={to('/transparency')}>
              {messages.footer.publicRecords}
            </Link>
            <Link to={to('/government')}>{messages.footer.officials}</Link>
            <Link to={to('/about')}>{messages.footer.aboutPortal}</Link>
            <Link to={to('/sources')}>{messages.footer.sources}</Link>
            <Link to={to('/corrections')}>{messages.footer.corrections}</Link>
            <Link to={to('/feedback-and-complaints')}>
              {messages.footer.feedbackAndComplaints}
            </Link>
            <Link to={to('/privacy')}>{messages.footer.privacy}</Link>
            <Link to={to('/accessibility')}>
              {messages.footer.accessibility}
            </Link>
          </div>
        </nav>
      </div>
      <div className="footer-base">
        <p className="footer-disclaimer">{messages.footer.disclaimer}</p>
        <div className="footer-meta">
          <div className="footer-legal">
            <span>{messages.footer.copyright}</span>
            <span>{messages.footer.licenseNote}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
