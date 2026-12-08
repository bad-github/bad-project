import {useFileInput} from '@/hooks/use-file-input';
import {useId, useRef, useState, type DragEvent} from 'react';
import {Button, Checkbox, Input, Label} from '@badnpm/ui';
import DocxViewer from './viewer';
import {defaultOptions, optionFields} from './options';

export default function DocxPreviewPage() {
  const id = useId();
  const [file, setFile] = useState<File | null>(null);
  const [version, setVersion] = useState(0);
  const [options, setOptions] = useState(defaultOptions);
  const [zoom, setZoom] = useState(1);
  const [error, setError] = useState('');
  const [dragging, setDragging] = useState(false);
  const depth = useRef(0);

  const selectFile = (next: File) => {
    if (!/\.docx$/i.test(next.name)) {
      setError('请选择 .docx 文件，不支持老版 .doc 或其他格式。');
      return false;
    }
    if (!next.size) {
      setError('文件内容为空，请重新选择。');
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
      setError('请每次拖入一个 DOCX 文件，不支持文件夹。');
      return;
    }
    selectFile(files[0]!);
  };

  return (
    <div className="grid h-full min-h-0 min-w-0 gap-6 p-4 lg:grid-cols-[minmax(0,1fr)_22rem] lg:grid-rows-[minmax(0,1fr)] lg:overflow-y-hidden!">
      <div className="flex min-h-0 min-w-0 flex-col gap-4 lg:overflow-y-auto lg:overscroll-contain lg:pr-2">
        {/* badnpm 暂无拖拽上传组件，容器只处理拖拽事件。 */}
        <div
          role="group"
          aria-label="DOCX 上传区域"
          className={`flex shrink-0 flex-col gap-3 rounded-md border border-dashed p-6 ${dragging ? 'border-primary bg-primary/5' : 'border-input'}`}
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
            {dragging ? '松开文件，即可预览' : '拖入一个 DOCX，或点击下方选择文件'}
          </p>
          <Label htmlFor={`${id}-file`} className="sr-only">
            选择 DOCX 文件
          </Label>
          <Input
            {...fileInput}
            id={`${id}-file`}
            type="file"
            accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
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
            <div className="flex min-w-0 shrink-0 items-center gap-3">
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
            {/* 显示选项变化时重建预览，缩放只修改 CSS，不重新解析文件。 */}
            <DocxViewer key={`${version}-${JSON.stringify(options)}`} file={file} options={options} zoom={zoom} />
          </>
        ) : (
          <div className="text-muted-foreground flex min-h-64 shrink-0 items-center justify-center rounded-md border p-6 text-sm">
            选择 DOCX 文件后，将在此显示预览。
          </div>
        )}
      </div>

      <aside
        aria-label="DOCX 显示操作"
        className="min-h-0 min-w-0 rounded-md border p-4 lg:h-full lg:overflow-y-auto lg:overscroll-contain"
      >
        <h1 className="text-lg font-semibold">docx-preview 操作</h1>
        <p className="text-muted-foreground mt-2 mb-5 text-sm">
          只读预览，复杂排版可能与 Word 不同；分页依赖文件中的标记，无法完全复现 Word 的自动分页。
        </p>
        <div className="flex flex-col gap-5">
          <section className="flex flex-col gap-3" aria-label="缩放">
            <h2 className="font-medium">缩放</h2>
            <p className="text-sm tabular-nums">当前比例：{Math.round(zoom * 100)}%</p>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={!file || zoom <= 0.5}
                onClick={() => setZoom((value) => Math.max(0.5, value - 0.1))}
              >
                缩小
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={!file || zoom >= 2}
                onClick={() => setZoom((value) => Math.min(2, value + 0.1))}
              >
                放大
              </Button>
              <Button variant="outline" size="sm" disabled={!file} onClick={() => setZoom(1)}>
                100%
              </Button>
            </div>
          </section>
          <section className="flex flex-col gap-3" aria-label="渲染选项">
            <h2 className="font-medium">渲染选项</h2>
            {optionFields.map(({key, label}) => (
              <div key={key} className="flex items-center gap-2">
                <Checkbox
                  id={`${id}-${key}`}
                  checked={options[key]}
                  onCheckedChange={(checked) => setOptions((current) => ({...current, [key]: checked}))}
                />
                <Label htmlFor={`${id}-${key}`}>{label}</Label>
              </div>
            ))}
            <p className="text-muted-foreground text-xs">选项变化后会重新解析文档。</p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setOptions(defaultOptions);
                setZoom(1);
              }}
            >
              恢复默认设置
            </Button>
          </section>
        </div>
      </aside>
    </div>
  );
}
