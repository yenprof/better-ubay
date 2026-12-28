import { ExternalLink, Info } from 'lucide-react';
import { siteConfig } from '../data/siteConfig';
import { useI18n } from '../i18n/useI18n';

export default function UnofficialNotice() {
  const { messages } = useI18n();

  return (
    <aside className="unofficial-notice" aria-label={messages.notice.ariaLabel}>
      <div className="unofficial-notice-inner">
        <Info aria-hidden />
        <p>
          <strong>{messages.notice.lead}</strong> {messages.notice.body}{' '}
          {messages.notice.officialFacebookLead}
        </p>
        <a
          className="unofficial-notice-link"
          href={siteConfig.officialFacebookUrl}
          target="_blank"
          rel="noreferrer"
        >
          {messages.notice.officialFacebookPage}
          <ExternalLink aria-hidden />
        </a>
      </div>
    </aside>
  );
}
