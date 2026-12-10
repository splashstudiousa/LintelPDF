import { createContext, useContext } from 'react';
import { LocaleCode } from './translations';

const LocaleContext = createContext<LocaleCode>('en');

export const LocaleProvider = LocaleContext.Provider;

export function useLocale(): LocaleCode {
  return useContext(LocaleContext);
}
