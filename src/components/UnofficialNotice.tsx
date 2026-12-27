import { Info } from 'lucide-react';
import { useI18n } from '../i18n/useI18n';

export default function UnofficialNotice() {
  const { messages } = useI18n();

  return (
    <aside className="unofficial-notice" aria-label={messages.notice.ariaLabel}>
      <div className="unofficial-notice-inner">
        <Info aria-hidden />
        <p>
          <strong>{messages.notice.lead}</strong> {messages.notice.body}
        </p>
      </div>
    </aside>
  );
}
