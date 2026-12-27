import { useState } from 'react';
import { Menu, Search, X } from 'lucide-react';
import { Link, NavLink } from './RouteTransition';
import { useI18n } from '../i18n/useI18n';
import LanguageSwitcher from './LanguageSwitcher';

export default function Header() {
  const [open, setOpen] = useState(false);
  const { messages, to } = useI18n();
  const navigation = [
    { label: messages.header.services, to: to('/services') },
    { label: messages.header.government, to: to('/government') },
    { label: messages.header.barangays, to: to('/barangays') },
    { label: messages.header.news, to: to('/news') },
    { label: messages.header.transparency, to: to('/transparency') },
    { label: messages.header.about, to: to('/about') },
  ];

  return (
    <header className="site-header">
      <div className="header-inner">
        <Link className="brand" to={to('/')} onClick={() => setOpen(false)}>
          <img src="/better-ubay-mark.svg" alt="" />
          <span>
            <strong>{messages.common.brandName}</strong>
            <small>{messages.common.brandTagline}</small>
          </span>
        </Link>

        <nav
          className={open ? 'primary-nav open' : 'primary-nav'}
          aria-label={messages.header.navAriaLabel}
        >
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
            to={to('/search')}
            onClick={() => setOpen(false)}
          >
            {messages.header.findHelp}
          </NavLink>
        </nav>

        <div className="header-actions">
          <LanguageSwitcher />
          <Link
            className="header-search"
            to={to('/search')}
            aria-label={messages.header.findHelpAriaLabel}
          >
            <Search aria-hidden />
            <span>{messages.header.findHelp}</span>
          </Link>
          <button
            className="menu-button"
            type="button"
            aria-expanded={open}
            aria-label={
              open ? messages.header.menuClose : messages.header.menuOpen
            }
            onClick={() => setOpen(value => !value)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
    </header>
  );
}
