import {useCallback, useLayoutEffect, useMemo, useState, type ReactNode} from 'react';
import {
  applyInterfaceScale,
  isInterfaceScale,
  readInterfaceScale,
  saveInterfaceScale,
  type InterfaceScale,
} from '@/utils/interface-scale';
import {InterfaceScaleContext} from './interface-scale-context';

export function InterfaceScaleProvider({children}: {children: ReactNode}) {
  const [scale, setScaleState] = useState(readInterfaceScale);
  useLayoutEffect(() => {
    applyInterfaceScale(scale);
  }, [scale]);

  const setScale = useCallback((nextScale: InterfaceScale) => {
    if (!isInterfaceScale(nextScale)) return;
    saveInterfaceScale(nextScale);
    setScaleState(nextScale);
  }, []);
  const value = useMemo(() => ({scale, setScale}), [scale, setScale]);

  return <InterfaceScaleContext.Provider value={value}>{children}</InterfaceScaleContext.Provider>;
}
