/** 默认滚动区域为 25rem，调用方传入的 height 保留其原始单位。 */
export const DEFAULT_TABLE_HEIGHT = '25rem';

/**
 * 虚拟行的初始预估高度，单位 rem；与两个 table*.module.less 的最小行高一致。
 * 实际行高仍由虚拟列表测量，换行、内边距与边框都可能让它超过此值。
 */
export const ESTIMATED_TABLE_ROW_HEIGHT_REM = 2;
