import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router';
import { loadPublishedBarangays } from '../../data/browserLoaders';

export function meta() {
  return [
    { title: 'Barangays | Better Ubay' },
    {
      name: 'description',
      content:
        'Browse verified barangay names, PSGC codes, review dates, and sources for Ubay, Bohol.',
    },
  ];
}

export default function BarangaysRoute() {
  const barangays = loadPublishedBarangays();

  return (
    <section className="directory-page">
      <div className="directory-heading">
        <p className="section-kicker">Government</p>
        <h1>Barangays of Ubay</h1>
        <p>
          Verified barangay records with Philippine Standard Geographic Code
          (PSGC) references for Ubay, Bohol.
        </p>
      </div>

      {barangays.length === 0 ? (
        <div className="directory-empty" role="status">
          <h2>No verified barangays yet</h2>
          <p>
            Better Ubay has not published a verified barangay record. Check
            official municipal channels or report a source-backed barangay.
          </p>
          <Link className="text-link" to="/corrections">
            Report missing or outdated information <ArrowRight aria-hidden />
          </Link>
        </div>
      ) : (
        <div className="directory-grid">
          {barangays.map(barangay => (
            <Link
              key={barangay.id}
              className="directory-card"
              to={`/barangays/${barangay.id}`}
            >
              <div>
                <h2>{barangay.name}</h2>
                <span>
                  PSGC {barangay.psgcCode} · {barangay.municipality}
                </span>
              </div>
              <ArrowRight aria-hidden />
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
