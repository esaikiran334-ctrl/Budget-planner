import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import en, { type TranslationKey } from './en'
import hi from './hi'
import kn from './kn'

export type Language = 'en' | 'kn' | 'hi'
type Dictionary = Record<TranslationKey, string>
type Translate = (key: TranslationKey, values?: Record<string, string | number>) => string

const LANGUAGE_STORAGE_KEY = 'smart-budget-planner-language'
const dictionaries: Record<Language, Dictionary> = { en, kn, hi }
export const localeByLanguage: Record<Language, string> = {
  en: 'en-IN',
  kn: 'kn-IN',
  hi: 'hi-IN',
}

function isLanguage(value: string | null): value is Language {
  return value === 'en' || value === 'kn' || value === 'hi'
}

function getInitialLanguage(): Language {
  try {
    const saved = localStorage.getItem(LANGUAGE_STORAGE_KEY)
    return isLanguage(saved) ? saved : 'en'
  } catch (error) {
    console.error('Unable to load the saved language preference.', error)
    return 'en'
  }
}

function translate(language: Language, key: TranslationKey, values?: Record<string, string | number>) {
  const message = dictionaries[language][key]
  if (!values) return message
  return message.replace(/\{(\w+)\}/g, (placeholder, name: string) => String(values[name] ?? placeholder))
}

type I18nContextValue = {
  language: Language
  setLanguage: (language: Language) => void
  t: Translate
}

const I18nContext = createContext<I18nContextValue | null>(null)

export function I18nProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>(getInitialLanguage)
  const t = useCallback<Translate>((key, values) => translate(language, key, values), [language])

  useEffect(() => {
    document.documentElement.lang = language
    document.title = t('siteName')
    document.querySelector('meta[name="description"]')?.setAttribute('content', `${t('siteName')} — ${t('tagline')} ${t('homeDescription')}`)
    try {
      localStorage.setItem(LANGUAGE_STORAGE_KEY, language)
    } catch (error) {
      console.error('Unable to save the language preference.', error)
    }
  }, [language, t])

  const value = useMemo(() => ({ language, setLanguage, t }), [language, t])
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

export function useI18n() {
  const context = useContext(I18nContext)
  if (!context) throw new Error('useI18n must be used within I18nProvider.')
  return context
}

export function formatMoney(value: number, currency: string, language: Language) {
  const locale = currency === 'INR' ? 'en-IN' : localeByLanguage[language]
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(Number.isFinite(value) ? value : 0)
}

export function formatDate(value: Date, language: Language, options: Intl.DateTimeFormatOptions) {
  return value.toLocaleDateString(localeByLanguage[language], options)
}
