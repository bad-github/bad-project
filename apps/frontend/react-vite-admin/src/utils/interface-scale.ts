import {StorageKeys} from '@/utils/storage-keys';

export const INTERFACE_SCALE_OPTIONS = [50, 75, 100, 125, 150, 175, 200, 300, 400, 500] as const;
export type InterfaceScale = (typeof INTERFACE_SCALE_OPTIONS)[number];

export function readShowScaleControls(): boolean {
  try {
    return localStorage.getItem(StorageKeys.showScaleControls) === 'true';
  } catch {
    return false;
  }
}

export function saveShowScaleControls(visible: boolean) {
  try {
    localStorage.setItem(StorageKeys.showScaleControls, String(visible));
  } catch {
    // 存储不可用时仍允许切换显示状态。
  }
}

export function isInterfaceScale(value: number): value is InterfaceScale {
  return INTERFACE_SCALE_OPTIONS.some((option) => option === value);
}

export function readInterfaceScale(): InterfaceScale {
  try {
    const value = Number(localStorage.getItem(StorageKeys.interfaceScale));
    return isInterfaceScale(value) ? value : 100;
  } catch {
    return 100;
  }
}

export function applyInterfaceScale(scale: InterfaceScale) {
  document.documentElement.style.setProperty('--app-interface-scale', `${scale}%`);
}

export function saveInterfaceScale(scale: InterfaceScale) {
  try {
    localStorage.setItem(StorageKeys.interfaceScale, String(scale));
  } catch {
    // 存储不可用时仍允许调整当前界面。
  }
}
