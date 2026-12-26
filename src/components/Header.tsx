import { useState } from 'react';
import { Menu, Search, X } from 'lucide-react';
import { Link, NavLink } from 'react-router';

const navigation = [
  { label: 'Services', to: '/services' },
  { label: 'Government', to: '/government' },
  { label: 'Barangays', to: '/barangays' },
  { label: 'News', to: '/news' },
  { label: 'Transparency', to: '/transparency' },
  { label: 'About', to: '/about' },
];

export default function Header() {
  const [open, setOpen] = useState(false);

  return (
    <header className="site-header">
      <div className="header-inner">
        <Link className="brand" to="/" onClick={() => setOpen(false)}>
          <img src="/better-ubay-mark.svg" alt="" />
          <span>
            <strong>Better Ubay</strong>
            <small>Community information portal</small>
          </span>
        </Link>

        <button
          className="menu-button"
          type="button"
          aria-expanded={open}
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen(value => !value)}
        >
          {open ? <X /> : <Menu />}
        </button>

        <nav className={open ? 'primary-nav open' : 'primary-nav'} aria-label="Primary">
          {navigation.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setOpen(false)}
            >
              {item.label}
            </NavLink>
          ))}
          <NavLink
            className="mobile-nav-search"
            to="/search"
            onClick={() => setOpen(false)}
          >
            Find help
          </NavLink>
        </nav>

        <Link
          className="header-search"
          to="/search"
          aria-label="Find help: search Better Ubay"
        >
          <Search aria-hidden />
          <span>Find help</span>
        </Link>
      </div>
    </header>
  );
}
