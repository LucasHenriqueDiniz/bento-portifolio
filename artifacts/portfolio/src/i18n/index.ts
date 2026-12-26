import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

import ptCommon from './locales/pt/common.json';
import ptHome from './locales/pt/home.json';
import ptResume from './locales/pt/resume.json';
import ptProjects from './locales/pt/projects.json';
import ptGallery from './locales/pt/gallery.json';
import ptApps from './locales/pt/apps.json';
import ptGame from './locales/pt/game.json';

import enCommon from './locales/en/common.json';
import enHome from './locales/en/home.json';
import enResume from './locales/en/resume.json';
import enProjects from './locales/en/projects.json';
import enGallery from './locales/en/gallery.json';
import enApps from './locales/en/apps.json';
import enGame from './locales/en/game.json';

const resources = {
  pt: {
    common: ptCommon,
    home: ptHome,
    resume: ptResume,
    projects: ptProjects,
    gallery: ptGallery,
    apps: ptApps,
    game: ptGame,
  },
  en: {
    common: enCommon,
    home: enHome,
    resume: enResume,
    projects: enProjects,
    gallery: enGallery,
    apps: enApps,
    game: enGame,
  },
};

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    supportedLngs: ['pt', 'en'],
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false,
    },
    detection: {
      // No htmlTag: index.html is always "pt-BR", which would win over the fallback.
      order: ['querystring', 'localStorage', 'navigator'],
      caches: ['localStorage'],
      lookupQuerystring: 'lang',
      lookupLocalStorage: 'i18nextLng',
      // "pt-BR" becomes "pt" before the match. i18next takes the first exact match it finds, so
      // a browser set to pt-BR, then en, would open in English.
      convertDetectedLanguage: (lng) => lng.split('-')[0],
    },
    ns: ['common', 'home', 'resume', 'projects', 'gallery', 'apps', 'game'],
    defaultNS: 'common',
    react: {
      useSuspense: false,
    },
    returnObjects: true,
  });

/**
 * Takes the language out of the address, `?lang=en`: it is kept in the browser by now, and a reload would go back to it
 * after the visitor picked the other one.
 */
export function clearAskedLanguage() {
  const address = new URL(window.location.href);
  if (!address.searchParams.has('lang')) return;
  address.searchParams.delete('lang');
  window.history.replaceState(window.history.state, '', address);
}

export default i18n;
