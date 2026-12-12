/**
 * Locale-aware number formatting shared by cards that display raw metrics.
 * The locale is the i18n language code ("pt" / "en"), which Intl resolves on its own.
 */

export const formatCount = (value: number, locale: string): string =>
  new Intl.NumberFormat(locale).format(value);
