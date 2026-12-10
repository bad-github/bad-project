import {createContext, useContext} from 'react';
import type {InterfaceScale} from '@/utils/interface-scale';

export const InterfaceScaleContext = createContext<{
  scale: InterfaceScale;
  setScale: (scale: InterfaceScale) => void;
  showScaleControls: boolean;
  setShowScaleControls: (visible: boolean) => void;
} | null>(null);

export function useInterfaceScale() {
  const context = useContext(InterfaceScaleContext);
  if (!context) throw new Error('useInterfaceScale must be used within InterfaceScaleProvider');
  return context;
}
