import { useEffect, type ReactNode } from 'react';
import {
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
  useLocation,
} from 'react-router';
import EmergencyStrip from '../components/EmergencyStrip';
import Header from '../components/Header';
import Footer from '../components/Footer';
import UnofficialNotice from '../components/UnofficialNotice';
import { localeFromPath } from '../i18n/locale';
import { useI18n } from '../i18n/useI18n';
import '../styles.css';

export function Layout({ children }: { children: ReactNode }) {
  const location = useLocation();
  const lang = localeFromPath(location.pathname);

  return (
    <html lang={lang}>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" type="image/svg+xml" href="/better-ubay-mark.svg" />
        <Meta />
        <Links />
      </head>
      <body>
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  const { locale, messages } = useI18n();
  const location = useLocation();
  const normalizedPath = location.pathname.replace(/\/+$/, '') || '/';
  const isHome = normalizedPath === '/' || normalizedPath === '/ceb';

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dataset.hydrated = 'true';
  }, [locale]);

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">
        {messages.layout.skipToMain}
      </a>
      {!isHome && <EmergencyStrip />}
      <Header />
      <UnofficialNotice />
      <main id="main-content" tabIndex={-1} data-pagefind-body>
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
