import type { ReactNode } from 'react';
import {
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
} from 'react-router';
import EmergencyStrip from '../components/EmergencyStrip';
import Header from '../components/Header';
import Footer from '../components/Footer';
import UnofficialNotice from '../components/UnofficialNotice';
import '../styles.css';

export function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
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
  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>
      <EmergencyStrip />
      <Header />
      <UnofficialNotice />
      <main id="main-content" tabIndex={-1} data-pagefind-body>
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
