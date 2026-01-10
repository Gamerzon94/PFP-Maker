import 'i18next';
import { defaultTranslations } from './i18n';

declare module 'i18next' {
  interface CustomTypeOptions {
    defaultNS: 'translation';
    resources: {
      translation: typeof defaultTranslations;
    };
  }
}