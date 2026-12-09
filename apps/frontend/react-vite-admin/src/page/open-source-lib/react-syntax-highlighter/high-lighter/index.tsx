import {useRemSize} from '@/hooks/use-rem-size';
import {PrismLight as SyntaxHighlighter} from 'react-syntax-highlighter';
// todo，使用一次加载一次？
import {vscDarkPlus, duotoneLight} from 'react-syntax-highlighter/dist/esm/styles/prism';
import VirtualRenderer from './virtual-renderer';
import {useTheme} from '@/hooks/use-theme';
import SimpleRenderer from './simple-renderer';

// SyntaxHighlighter中render的属性
export interface HLRendererProps {
  rows: rendererNode[];
  stylesheet: {[key: string]: React.CSSProperties};
  useInlineStyles: boolean;
}
type TProps = {
  language: string;
  data: string;
  isVirtual?: boolean; // 是否开启虚拟滚动，若开启则需要传递虚拟高度
  /** 调用方提供的实际 CSS 像素高度，不重复缩放。 */
  virtualHeight?: number;
  autoScrollBottom?: boolean;
  className?: string;
};

export default function Highlighter(props: TProps) {
  const remSize = useRemSize();
  // 样式与虚拟行计算共用同一行高，单位 rem。
  const lineHeightRem = 1.5;
  // 默认视口 31.25rem，代码行高 1.5rem，数字 API 使用实际根字号换算。
  const {data, language, isVirtual, virtualHeight = 31.25 * remSize, autoScrollBottom} = props;
  const {resolvedTheme: theme = 'light'} = useTheme();
  return (
    <SyntaxHighlighter
      showLineNumbers
      // wrapLongLines，虚拟列表时每行高度是确定的，所以不建议设置此属性
      language={language}
      style={theme === 'dark' ? vscDarkPlus : duotoneLight}
      customStyle={{
        ...(isVirtual ? {height: virtualHeight} : {height: '100%'}),
        minWidth: '100%',
        // width: 'fit-content',
        width: '100%',
        fontSize: '1rem',
        lineHeight: `${lineHeightRem}rem`,
        padding: 0,
        margin: 0,
      }}
      renderer={(props) => (
        <>
          {isVirtual ? (
            // 注意设置虚拟化高度时要注意中间容器的padding、border等
            <VirtualRenderer
              {...props}
              height={virtualHeight}
              autoScrollBottom={autoScrollBottom}
              rowHeight={lineHeightRem * remSize}
            />
          ) : (
            <SimpleRenderer {...props} />
          )}
        </>
      )}
    >
      {data}
    </SyntaxHighlighter>
  );
}
