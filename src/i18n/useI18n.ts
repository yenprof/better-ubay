import { useLocation } from 'react-router';
import { getMessages, type Messages } from './messages';
import { localeFromPath, localizePath, type Locale } from './locale';

export interface I18n {
  locale: Locale;
  messages: Messages;
  to: (path: string) => string;
}

export function useI18n(): I18n {
  const location = useLocation();
  const locale = localeFromPath(location.pathname);
  return {
    locale,
    messages: getMessages(locale),
    to: path => localizePath(path, locale),
  };
}
