export const defaultOptions = {
  inWrapper: true,
  breakPages: true,
  ignoreLastRenderedPageBreak: false,
  renderHeaders: true,
  renderFooters: true,
  renderFootnotes: true,
  renderEndnotes: true,
  ignoreWidth: false,
  ignoreHeight: false,
  ignoreFonts: false,
};
export type PreviewOptions = typeof defaultOptions;

export const optionFields: {key: keyof PreviewOptions; label: string}[] = [
  {key: 'inWrapper', label: '显示纸张背景与阴影（inWrapper）'},
  {key: 'breakPages', label: '按文档分页标记分页'},
  {key: 'ignoreLastRenderedPageBreak', label: '忽略 Word 保存的分页标记'},
  {key: 'renderHeaders', label: '显示页眉'},
  {key: 'renderFooters', label: '显示页脚'},
  {key: 'renderFootnotes', label: '显示脚注'},
  {key: 'renderEndnotes', label: '显示尾注'},
  {key: 'ignoreWidth', label: '忽略原始页面宽度'},
  {key: 'ignoreHeight', label: '忽略原始页面高度'},
  {key: 'ignoreFonts', label: '忽略文档字体'},
];
