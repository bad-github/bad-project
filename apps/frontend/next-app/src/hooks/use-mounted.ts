'use client';

import {useSyncExternalStore} from 'react';

// 原实现：首次返回 false，挂载后的 Effect 将状态更新为 true。
// import {useEffect, useState} from 'react';
//
// export function useMounted() {
//   const [mounted, setMounted] = useState(false);
//
//   useEffect(() => {
//     setMounted(true);
//   }, []);
//
//   return mounted;
// }

// 没有需要监听的外部数据，提供稳定的空订阅及清理函数即可。
const subscribe = () => () => {};
// 水合完成后的客户端快照，对应原实现更新后的 mounted = true。
const getSnapshot = () => true;
// 服务端渲染和客户端首次水合都使用 false，对应原实现的初始状态。
const getServerSnapshot = () => false;

export function useMounted() {
  // React 在水合后检查客户端快照，从 false 更新为 true。
  // 对 ClientOnly 的显示效果而言，这对应原先 Effect 中的 setMounted(true)，
  // 并非执行挂载副作用；纯客户端新挂载时会直接返回 true。
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
