import './index.css';
import {memo} from 'react';
import {useRemSize} from '@/hooks/use-rem-size';
import {Handle, NodeResizeControl, NodeResizer, Position, type Node, type NodeProps} from '@xyflow/react';
import {MoveDiagonal2Icon} from 'lucide-react';
import {NodeType} from '../../types';

type TData = {
  label?: string;
  childrenRender?: React.ReactNode | ((props: any) => React.ReactNode);
  resize?: 'selected';
};
/**
 * resize
 *    selected: 被选择时才允许缩放
 */
export type TResizableNode = Node<TData, typeof NodeType.resizableNode>;

const ResizableNode = (props: NodeProps<TResizableNode>) => {
  // 缩放控件的最小尺寸接收画布内的像素数，随根字号换算；节点位置保持原坐标。
  const remSize = useRemSize();
  const {
    data: {label, resize, childrenRender},
    type,
    isConnectable,
    selected,
  } = props;
  return (
    <>
      {resize === 'selected' ? (
        // 选中时可缩放
        <NodeResizer minWidth={6.25 * remSize} minHeight={1.875 * remSize} isVisible={selected} />
      ) : (
        // 随时可缩放
        <NodeResizeControl
          // 需要设置z-index，防止children顶层也是定位元素，如果children顶层不是定位元素则不需要设置
          style={{border: 'none', backgroundColor: 'transparent', zIndex: 100}}
          // 没看出这两个的属性的作用，反而在style设置样式可以生效
          minWidth={6.25 * remSize}
          minHeight={3.125 * remSize}
        >
          <MoveDiagonal2Icon className="absolute right-0 bottom-0 size-4 cursor-nwse-resize" />
        </NodeResizeControl>
      )}

      <Handle type="target" position={Position.Top} isConnectable={isConnectable} />
      {typeof childrenRender === 'function' ? childrenRender({type, label}) : childrenRender}
      <Handle type="source" position={Position.Bottom} isConnectable={isConnectable} />
    </>
  );
};

export default memo(ResizableNode);
export const ResizableNodeType = {
  [NodeType.resizableNode]: ResizableNode,
};
