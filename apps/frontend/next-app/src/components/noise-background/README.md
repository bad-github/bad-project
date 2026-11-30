# NoiseBackground

使用参考网站的原始噪点 PNG 本地平铺，模拟细微颗粒质感，不模糊内容。浅色主题对纹理反相显示深色颗粒，深色主题直接显示原始浅色颗粒。没有 SVG filter、帧动画或客户端主题计算；图片仍有首次加载、解码和绘制开销。

## 用法

```tsx
import NoiseBackground from '@/components/noise-background';

<NoiseBackground
  className="text-foreground w-full max-w-sm rounded-xl border p-6"
  opacity={0.12}
  textureSize={256}
>
  <p>容器内容</p>
</NoiseBackground>
```

当前仅在公共 footer 中使用，通过独立的绝对定位装饰层覆盖 footer 范围；导航、作品集、技能页和 demo 内容区保持原样。底色和颗粒颜色自动适配明暗主题。

## Props

| Prop | 默认值 | 作用 |
| --- | --- | --- |
| `opacity` | `0.08` | 纹理透明度，限制为 0～1，不影响内容 |
| `textureSize` | `256` | 平铺单元边长，CSS px，限制为 16～2048；越小颗粒越细密 |
| `lightImageSrc` | `NoiseImage.src`（静态导入） | 浅色主题的深色颗粒图片 URL |
| `darkImageSrc` | `NoiseImage.src`（静态导入） | 深色主题的浅色颗粒图片 URL |
| `backgroundColor` | 主题背景色（`bg-background`） | 未传时随主题切换；传入时使用固定底色，`style.backgroundColor` 优先 |
| `blendMode` | `normal` | CSS 混合模式，如 `soft-light`、`multiply`、`overlay` |

支持普通 `div` 的属性，包括 `children`、`className`、`style`、事件和无障碍属性。高度由内容或调用方样式决定；圆角会裁剪纹理。装饰层不拦截鼠标，不进入辅助技术阅读顺序。

背景色与纹理选择分别跟随项目的主题 CSS；`.dark` 下使用 `darkImageSrc`。默认两种主题复用同一张原图，仅浅色主题对装饰层使用 `invert(1)`，不会反相内容；自定义 `lightImageSrc` 时直接显示，不自动反相。无需读取客户端主题或等待挂载。文字颜色由调用方控制，使用 `text-foreground` 和 `text-muted-foreground` 适配主题。可用 `className="bg-muted"` 更换底面，或传入固定 `backgroundColor`。

## 本地素材与性能

- `src/assets/image/noise.png`：参考站原始 256×256 噪点贴图，约 35 KB；组件静态导入后，通过 `NoiseImage.src` 引用构建生成的资源地址。
- 来源：[Kenzy 作品集](https://kenzyekanem.framer.website/)，[原始素材](https://framerusercontent.com/images/6mcf62RlDfRfU61Yg5vb2pefpi4.png?width=256&height=256)。保留原图，不使用 AI 生成替代品。
- 两种主题复用同一资源，仅切换装饰层颜色；也可通过两个 src props 指定自己的主题图片。
- CSS `background-repeat: repeat` 平铺同一张小图，不会按平铺次数重复下载。图片可以被浏览器缓存；具体缓存时间由部署服务器的响应头控制。
- 移除了 SVG 版本的 `frequency`、`octaves`、`seed`，现改用 `textureSize` 调节视觉密度；不再实时计算噪声函数。
- 请保留容器的 `relative`、`isolate` 和装饰层定位关系，避免背景影响其他区域。
