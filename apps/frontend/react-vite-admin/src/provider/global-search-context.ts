import {createContext, useContext} from 'react';

export const GlobalSearchContext = createContext<{
  open: boolean;
  openSearch: () => void;
} | null>(null);

export function useGlobalSearch() {
  const context = useContext(GlobalSearchContext);
  if (!context) throw new Error('useGlobalSearch must be used within GlobalSearchProvider');
  return context;
}
