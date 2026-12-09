/**
 * 原有界面以 16px 为设计基准，数字列宽等配置仍按该基准表达。
 * 这是设计尺寸的换算约定，不是浏览器默认字号，也不是当前 html 的实际字号。
 * 不应随用户字号或缩放比例修改，否则会抵消 rem 对用户设置的响应。
 */
const DESIGN_BASE_FONT_SIZE_PX = 16;

/**
 * 将设计稿中的像素尺寸转为 CSS rem 字符串，例如 160 → '10rem'。
 * 当实际根字号为 20px 时，10rem 自动呈现为 200 CSS px。
 * 仅用于设计配置；DOM 测量、鼠标坐标及虚拟列表返回的像素值保持原单位。
 * 数字像素 API 如需表达 rem 尺寸，应使用 useRemSize() 的返回值换算。
 */
export function designPxToRem(designPixels: number): string {
  return `${designPixels / DESIGN_BASE_FONT_SIZE_PX}rem`;
}
