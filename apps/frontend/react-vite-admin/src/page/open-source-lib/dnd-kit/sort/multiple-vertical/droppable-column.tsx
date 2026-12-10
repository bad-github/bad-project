import type {Data, UniqueIdentifier} from '@dnd-kit/core';
import React from 'react';
import SortableItem from '../../components/sortable-item';
import type {Disabled} from '@dnd-kit/sortable/dist/types';

type TProps = {
  id: UniqueIdentifier;
  disabled?: boolean | Disabled;
  data?: Data;
  className?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
};

export default function DroppableColumn(props: TProps) {
  const {id, className, style, disabled, data, children} = props;
  // 手柄对齐 2.5rem 列头的中心，并保留外框 1px 边框的偏移。
  return (
    <SortableItem
      className={className}
      style={style}
      id={id}
      data={data}
      disabled={disabled}
      enableOverlay
      handle
      handleProps={{className: 'top-[calc(1.25rem+1px)] right-2'}}
    >
      {children}
    </SortableItem>
  );
}
