import {useFileInput} from '@/hooks/use-file-input';
import {useId, useRef, useState, type DragEvent} from 'react';
import {Button, Input, Label} from '@badnpm/ui';
import PdfViewer from './viewer';

export default function PdfjsDistPage() {
  const inputId = useId();
  const [controlsContainer, setControlsContainer] = useState<HTMLDivElement | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [version, setVersion] = useState(0);
  const [error, setError] = useState('');
  const [dragging, setDragging] = useState(false);
  const depth = useRef(0);

  const selectFile = (next: File) => {
    if (!/\.pdf$/i.test(next.name)) {
      setError('请选择 .pdf 文件。');
      return false;
    }
    if (!next.size) {
      setError('文件内容为空，请选择其他 PDF。');
      return false;
    }
    setError('');
    setFile(next);
    setVersion((value) => value + 1);
    return true;
  };
  const fileInput = useFileInput(file, selectFile);
  const drop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    depth.current = 0;
    setDragging(false);
    const {files, items} = event.dataTransfer;
    if (files.length !== 1 || Array.from(items).some((item) => item.webkitGetAsEntry?.()?.isDirectory)) {
      setError('请每次拖入一个 PDF 文件，不支持文件夹。');
      return;
    }
    selectFile(files[0]!);
  };

  return (
    // 桌面端限制在路由可用高度内；覆盖 full-child 默认的页面级滚动，交给左右两栏处理。
    <div className="grid h-full min-h-0 min-w-0 gap-6 p-4 lg:grid-cols-[minmax(0,1fr)_22rem] lg:grid-rows-[minmax(0,1fr)] lg:overflow-y-hidden!">
      <div className="flex min-h-0 min-w-0 flex-col gap-4 lg:overflow-y-auto lg:overscroll-contain lg:pr-2">
        {/* badnpm 暂无拖拽上传组件，容器仅处理拖拽，控件仍使用库中组件。 */}
        <div
          role="group"
          aria-label="PDF 上传区域"
          className={`flex flex-col gap-3 rounded-md border border-dashed p-6 ${dragging ? 'border-primary bg-primary/5' : 'border-input'}`}
          onDragEnter={(event) => {
            if (event.dataTransfer.types.includes('Files')) {
              event.preventDefault();
              depth.current += 1;
              setDragging(true);
            }
          }}
          onDragOver={(event) => {
            if (event.dataTransfer.types.includes('Files')) {
              event.preventDefault();
              event.dataTransfer.dropEffect = 'copy';
            }
          }}
          onDragLeave={() => {
            depth.current = Math.max(0, depth.current - 1);
            if (!depth.current) setDragging(false);
          }}
          onDrop={drop}
        >
          <p role="status" className="text-sm">
            {dragging ? '松开文件，即可预览' : '将一个 PDF 拖到此处，或点击下方选择文件'}
          </p>
          <Label htmlFor={inputId} className="sr-only">
            选择 PDF 文件
          </Label>
          <Input
            {...fileInput}
            id={inputId}
            type="file"
            accept=".pdf,application/pdf"
            aria-label="选择 PDF 文件"
            className="max-w-lg"
          />
        </div>
        {error && (
          <p role="alert" className="text-destructive text-sm">
            {error}
          </p>
        )}
        {file ? (
          <>
            <div className="flex min-w-0 items-center gap-3">
              <p className="truncate text-sm" title={file.name}>
                {file.name}
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setFile(null);
                  setError('');
                }}
              >
                清空
              </Button>
            </div>
            <PdfViewer key={version} file={file} controlsContainer={controlsContainer} />
          </>
        ) : (
          <div className="text-muted-foreground flex min-h-64 items-center justify-center rounded-md border p-6 text-sm">
            选择 PDF 文件后，将在此显示预览。
          </div>
        )}
      </div>
      <aside
        aria-label="PDF.js API 操作"
        className="min-h-0 min-w-0 rounded-md border p-4 lg:h-full lg:overflow-y-auto lg:overscroll-contain"
      >
        <h2 className="text-lg font-semibold">PDF.js API 操作</h2>
        {!file && <p className="text-muted-foreground text-sm">请先选择 PDF 文件。</p>}
        <div ref={setControlsContainer} />
      </aside>
    </div>
  );
}
