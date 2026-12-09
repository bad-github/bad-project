/** 虚拟列表示例的设计尺寸，单位 rem；数字 API 使用 useRemSize() 转为实际 CSS 像素。
 * 容器测量值和滚动条宽度已经是实际像素，不参与此换算。
 */
export const VIRTUAL_LAYOUT = {
  itemHeightRem: 4,
  horizontalItemWidthRem: 8,
  gridCellSizeRem: 10,
  viewportHeightRem: 31.25,
} as const;
