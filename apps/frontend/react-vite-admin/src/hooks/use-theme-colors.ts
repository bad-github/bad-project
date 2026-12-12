import {useMemo, useSyncExternalStore} from 'react';

// Record描述“键名→值”的字典；模板字符串类型要求值以--开头，符合CSS变量命名。
// Readonly只限制TypeScript中的修改操作，不会在运行时冻结对象。
export type ThemeColorVariables = Readonly<Record<string, `--${string}`>>;

/** 与UI库的语义颜色令牌保持一致，默认覆盖常见Canvas、图表和编辑器场景。 */
// 末尾as const保留各键值的字面量类型；satisfies检查结构，同时保留这些精确类型。
export const themeColorVariables = {
  background: '--background',
  foreground: '--foreground',
  card: '--card',
  cardForeground: '--card-foreground',
  popover: '--popover',
  popoverForeground: '--popover-foreground',
  primary: '--primary',
  primaryForeground: '--primary-foreground',
  secondary: '--secondary',
  secondaryForeground: '--secondary-foreground',
  muted: '--muted',
  mutedForeground: '--muted-foreground',
  accent: '--accent',
  accentForeground: '--accent-foreground',
  destructive: '--destructive',
  border: '--border',
  input: '--input',
  ring: '--ring',
  chart1: '--chart-1',
  chart2: '--chart-2',
  chart3: '--chart-3',
  chart4: '--chart-4',
  chart5: '--chart-5',
  sidebar: '--sidebar',
  sidebarForeground: '--sidebar-foreground',
  sidebarPrimary: '--sidebar-primary',
  sidebarPrimaryForeground: '--sidebar-primary-foreground',
  sidebarAccent: '--sidebar-accent',
  sidebarAccentForeground: '--sidebar-accent-foreground',
  sidebarBorder: '--sidebar-border',
  sidebarRing: '--sidebar-ring',
} as const satisfies ThemeColorVariables;

// keyof T取出映射的所有键，再将每个键的值类型改为string。
// 例如{canvas: '--muted'}对应的结果类型为{canvas: string}。
// 不传T时，默认使用上方完整语义色映射的类型。
export type ThemeColors<T extends ThemeColorVariables = typeof themeColorVariables> = {
  [Key in keyof T]: string;
};

function readThemeColors(variables: ThemeColorVariables): Record<string, string> {
  // document.documentElement是页面的<html>元素，本项目的主题变量定义在它上面。
  // getComputedStyle读取浏览器应用样式表、继承和层叠规则后的样式，包含当前主题的CSS变量；
  // element.style只能读取行内样式，无法替代这里的读取。
  const style = getComputedStyle(document.documentElement);

  // Object.entries将对象转为键值对数组，例如{canvas: '--muted'}→[['canvas', '--muted']]。
  // map保留业务键名canvas，把变量名--muted替换为该变量在当前主题下的实际值。
  // getPropertyValue按CSS属性名取值；trim去掉字符串两端空白，未定义的变量会得到空字符串。
  // Object.fromEntries再把处理后的键值对还原成对象，例如{canvas: 'oklch(0.97 0 0)'}。
  return Object.fromEntries(
    Object.entries(variables).map(([key, variable]) => [key, style.getPropertyValue(variable).trim()])
  );
}

function subscribe(onChange: () => void) {
  // MutationObserver是浏览器的DOM变化监听器，变化发生时调用React传入的onChange，通知其重新读取颜色。
  // observe指定监听目标；attributes: true表示只监听<html>自身的属性变化，不监听其子节点。
  // 主题Provider通过class、data-theme等属性应用主题，所以这里等属性实际变化后再读取颜色。
  // 不限定属性名，也能响应自定义data属性和style中的CSS变量覆盖。
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {attributes: true});
  // React在取消订阅或组件卸载时调用这个清理函数；disconnect停止监听，防止残留订阅。
  return () => observer.disconnect();
}

/**
 * 读取根元素的CSS颜色变量，供无法直接解析var(--...)的Canvas、图表等使用。
 * 此Hook用于客户端DOM环境；返回颜色原值（可能为oklch），不转换颜色格式。
 * 未定义的变量返回空字符串，调用方可按业务需要提供回退颜色。
 *
 * useThemeColors()：读取默认语义色，例如colors.primary、colors.chart1。
 * useThemeColors({canvas: '--muted'})：只读取指定变量，保留自定义键名的类型推导。
 * useThemeColors({...themeColorVariables, custom: '--custom-color1'})：扩展默认映射。
 *
 * 保留函数重载是为了让TypeScript根据调用方式精确推导返回对象有哪些键，提供键名补全并检查拼写错误：
 * 无参调用返回默认语义色的键；传入具体映射时，返回该映射的键，例如{canvas: '--muted'}只返回canvas。
 * 若仅使用返回Record<string, string>的普通函数，任意字符串键都会被类型接受，无法检查键名是否存在。
 * 如果传入的映射本身已被标注为宽泛的ThemeColorVariables，其具体键名信息也已丢失，重载无法恢复。
 *
 * 重载不是运行功能所必需的；前两行仅声明调用类型，没有函数体，第三个才是唯一实际实现。
 * 编译成JavaScript后只保留实现函数，不会生成三个Hook，也不会执行三次。
 */
// 无参数调用：返回默认映射的全部键，可直接使用colors.primary、colors.chart1等。
export function useThemeColors(): ThemeColors;
// 传入映射：T推导该映射的类型，const泛型尽量保留字面量信息，返回值只包含传入的键。
// 例如useThemeColors({canvas: '--muted'})返回值有canvas，而不会被推导成默认颜色集合。
export function useThemeColors<const T extends ThemeColorVariables>(variables: T): ThemeColors<T>;
// 唯一的运行时实现：省略参数时使用默认映射，两种调用方式共用下方读取与订阅逻辑。
export function useThemeColors(variables: ThemeColorVariables = themeColorVariables): Record<string, string> {
  // useSyncExternalStore将React连接到外部数据源，这里的数据源是DOM中的主题样式。
  // 第一个参数subscribe负责监听变化；第二个参数getSnapshot负责读取“当前数据快照”。
  // React用Object.is比较前后快照：直接返回新对象会一直被判定为变化，因此用JSON.stringify生成字符串。
  // 序列化结果同时包含键名与颜色值；内容不变时字符串相等，避免无意义的重复渲染。
  // subscribe定义在组件外，函数引用固定；传入新的内联映射对象也不会重建Observer。
  const snapshot = useSyncExternalStore(subscribe, () => JSON.stringify(readThemeColors(variables)));

  // JSON.parse把字符串快照还原为颜色字典；快照来自本Hook自行序列化的对象，不解析外部输入。
  // useMemo缓存解析结果，依赖数组[snapshot]表示只在快照变化时重新解析，避免每次渲染创建新字典。
  return useMemo<Record<string, string>>(() => JSON.parse(snapshot), [snapshot]);
}
