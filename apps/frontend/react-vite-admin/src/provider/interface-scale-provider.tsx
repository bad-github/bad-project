import {useCallback, useLayoutEffect, useMemo, useState, type ReactNode} from 'react';
import {
  applyInterfaceScale,
  isInterfaceScale,
  readInterfaceScale,
  saveInterfaceScale,
  readShowScaleControls,
  saveShowScaleControls,
  type InterfaceScale,
} from '@/utils/interface-scale';
import {InterfaceScaleContext} from './interface-scale-context';

export function InterfaceScaleProvider({children}: {children: ReactNode}) {
  const [scale, setScaleState] = useState(readInterfaceScale);
  const [showScaleControls, setShowScaleControlsState] = useState(readShowScaleControls);
  useLayoutEffect(() => {
    applyInterfaceScale(scale);
  }, [scale]);

  const setScale = useCallback((nextScale: InterfaceScale) => {
    if (!isInterfaceScale(nextScale)) return;
    saveInterfaceScale(nextScale);
    setScaleState(nextScale);
  }, []);
  const setShowScaleControls = useCallback((visible: boolean) => {
    saveShowScaleControls(visible);
    setShowScaleControlsState(visible);
  }, []);
  const value = useMemo(
    () => ({scale, setScale, showScaleControls, setShowScaleControls}),
    [scale, setScale, showScaleControls, setShowScaleControls]
  );

  return <InterfaceScaleContext.Provider value={value}>{children}</InterfaceScaleContext.Provider>;
}
