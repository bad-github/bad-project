import {useLayoutEffect, useState} from 'react';

/**
 * 返回当前 1rem 对应的 CSS 像素数，例如根字号 20px 时返回 20。
 * 用于只接受数字像素的 API：2rem 树行高应传入 2 * remSize。
 * 普通 CSS 样式直接使用 rem，无需经过本 Hook。
 *
 * html 的百分比字号以浏览器默认字号为基础，应用缩放还会进一步调整它，
 * 因此不能假定 1rem 固定等于设计基准 16px，也不能只读取应用缩放百分比。
 * 这里用 ResizeObserver 观察 1rem 探针，跟随实际根字号变化。
 * 返回值是 CSS 像素，无需乘 devicePixelRatio 或浏览器页面缩放倍率。
 * 此 Hook 用于客户端 DOM 环境；每个实例独立创建探针并在卸载时清理。
 */
export function useRemSize() {
  const [remSize, setRemSize] = useState(() => parseFloat(getComputedStyle(document.documentElement).fontSize));

  useLayoutEffect(() => {
    // 探针脱离文档流、不可见且无交互，不占页面布局空间。
    const probe = document.createElement('div');
    probe.style.cssText = 'position:fixed;width:1rem;height:0;visibility:hidden;pointer-events:none;';
    probe.setAttribute('aria-hidden', 'true');
    document.body.appendChild(probe);
    // 测量结果保留小数，避免非整数根字号下虚拟列表累计出现位置偏差。
    const update = () => setRemSize(probe.getBoundingClientRect().width);
    const observer = new ResizeObserver(update);
    observer.observe(probe);
    // 挂载时立即同步；后续 Provider 的 layout effect 改变根字号时，观察器继续同步。
    update();
    return () => {
      observer.disconnect();
      probe.remove();
    };
  }, []);

  return remSize;
}
