import {useEffect, useRef, type ChangeEvent} from 'react';

function syncFile(input: HTMLInputElement | null, file: File | null) {
  if (!input) return;
  if (!file) {
    input.value = '';
    return;
  }
  // 文件框不能通过 value 设置文件名；用 FileList 同步拖入或已选择的真实文件。
  const transfer = new DataTransfer();
  transfer.items.add(file);
  input.files = transfer.files;
}

/** 保持文件框与预览文件一致，同时支持重复选择、取消选择和校验失败后的恢复。 */
export function useFileInput(file: File | null, onSelect: (file: File) => boolean) {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    syncFile(ref.current, file);
  }, [file]);

  return {
    ref,
    onClick: () => {
      // 仅在打开选择器前清空，使同一个文件也能触发 change。
      if (ref.current) ref.current.value = '';
    },
    onCancel: () => syncFile(ref.current, file),
    onChange: (event: ChangeEvent<HTMLInputElement>) => {
      const next = event.currentTarget.files?.[0];
      if (!next || !onSelect(next)) syncFile(ref.current, file);
    },
  };
}
