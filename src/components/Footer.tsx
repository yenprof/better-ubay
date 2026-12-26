import { Link } from 'react-router';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <img src="/better-ubay-mark.svg" alt="" />
          <div>
            <strong>Better Ubay</strong>
            <p>Community unofficial local government portal</p>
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
        <span>Independent community information site</span>
        <span>Ubay · Bohol · Philippines</span>
      </div>
    </footer>
  );
}
