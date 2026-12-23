import { useTranslation } from 'react-i18next';
import { Globe } from 'lucide-react';
import { cn } from '@/lib/utils';

interface LanguageSwitcherProps {
  className?: string;
}

export function LanguageSwitcher({ className = '' }: LanguageSwitcherProps) {
  const { t, i18n } = useTranslation('common');
  // Normalize language code (pt-BR -> pt, en-US -> en)
  const currentLang = i18n.language?.split('-')[0] || 'pt';

  const toggleLanguage = () => {
    const newLang = currentLang === 'pt' ? 'en' : 'pt';
    i18n.changeLanguage(newLang);
  };

  return (
    <button
      type="button"
      onClick={toggleLanguage}
      aria-label={t('buttons.switchLanguage')}
      className={cn(
        'flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg border transition-colors',
        'text-gray-600 border-gray-300 hover:text-gray-900 hover:border-gray-400',
        'dark:text-gray-400 dark:border-gray-700 dark:hover:text-gray-200 dark:hover:border-gray-600',
        className
      )}
    >
      <Globe size={13} />
      <span>{currentLang === 'pt' ? 'EN' : 'PT'}</span>
    </button>
  );
}
