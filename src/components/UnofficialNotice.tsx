import { Info } from 'lucide-react';

export default function UnofficialNotice() {
  return (
    <aside className="unofficial-notice" aria-label="Portal status">
      <div className="unofficial-notice-inner">
        <Info aria-hidden />
        <p>
          <strong>Community-run, unofficial portal.</strong>{' '}
          Better Ubay is not a government website. Confirm transactions,
          requirements, and emergency information with the responsible office.
        </p>
      </div>
    </aside>
  );
}
