
"use client";

import en from '../../messages/en.json';
import hi from '../../messages/hi.json';
import ta from '../../messages/ta.json';

const translations = {
  en,
  hi,
  ta,
};

type TranslationKey = keyof typeof en;
type NestedKey<T> = T extends object ? { [K in keyof T]: `${K & string}` | `${K & string}.${NestedKey<T[K]>}` }[keyof T] : never;


export const useTranslations = () => {
  // In a real app with next-intl, we'd use useLocale()
  // For this demo, we'll hardcode it but build a system that can be expanded.
  const locale = 'en'; 

  const t = (key: NestedKey<typeof en>, values?: Record<string, string | number>) => {
    const keys = key.split('.');
    let result: any = translations[locale];

    for (const k of keys) {
      result = result?.[k];
      if (result === undefined) {
        // Fallback to English if key not found
        result = en;
        for (const k_en of keys) {
            result = result?.[k_en];
        }
        if (result === undefined) return key; // Return the key if still not found
      }
    }

    if (typeof result === 'string' && values) {
      return Object.entries(values).reduce((acc, [k, v]) => {
        return acc.replace(`{${k}}`, String(v));
      }, result);
    }
    
    return result as string;
  };

  return t;
};
