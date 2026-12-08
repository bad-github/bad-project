import {useId, useState} from 'react';
import {Button, Input, Label} from '@badnpm/ui';
import type {PDFDocumentProxy} from 'pdfjs-dist';
import type {PDFViewer, EventBus} from 'pdfjs-dist/web/pdf_viewer.mjs';

export interface PdfSession {
  viewer: PDFViewer;
  goToPage: (page: number) => void;
  setScale: (scale: number) => void;
  setScaleValue: (value: string) => void;
  rotate: (delta: number) => void;
  setScrollMode: (mode: number) => void;
  setSpreadMode: (mode: number) => void;
  document: PDFDocumentProxy;
  eventBus: EventBus;
  scrollModes: {VERTICAL: number; HORIZONTAL: number; PAGE: number};
  spreadModes: {NONE: number; ODD: number};
}

interface Props {
  session: PdfSession | null;
  page: number;
  pageCount: number;
  scale: number;
  disabled: boolean;
  fileName: string;
}

/** 独立操作面板：通过同一个阅读器会话控制左侧文档，不重建 PDF。 */
export default function PdfControls({session, page, pageCount, scale, disabled, fileName}: Props) {
  const id = useId();
  const [query, setQuery] = useState('');
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);

  const find = (again = false, previous = false) => {
    if (!session || !query.trim()) return;
    session.eventBus.dispatch('find', {
      source: session.viewer,
      type: again ? 'again' : '',
      query,
      caseSensitive: false,
      entireWord: false,
      highlightAll: true,
      findPrevious: previous,
      matchDiacritics: false,
    });
  };

  const download = async (includeChanges: boolean) => {
    if (!session || saving) return;
    setSaving(true);
    setMessage('');
    try {
      const bytes = await (includeChanges ? session.document.saveDocument() : session.document.getData());
      const url = URL.createObjectURL(new Blob([new Uint8Array(bytes)], {type: 'application/pdf'}));
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = includeChanges ? fileName.replace(/\.pdf$/i, '-已填写.pdf') : fileName;
      anchor.click();
      // 让浏览器先接管下载，再释放对象 URL。
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setMessage('已生成下载文件。');
    } catch {
      setMessage('下载失败，请重试。');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <fieldset disabled={disabled} className="flex min-w-0 flex-col gap-3">
        <legend className="mb-2 font-medium">分页</legend>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={disabled || page <= 1}
            onClick={() => session?.viewer.previousPage()}
          >
            上一页
          </Button>
          <span className="text-sm tabular-nums" aria-live="polite">
            {pageCount ? `${page} / ${pageCount}` : '— / —'}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={disabled || page >= pageCount}
            onClick={() => session?.viewer.nextPage()}
          >
            下一页
          </Button>
        </div>
        <form
          className="flex items-end gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            const value = Number(new FormData(event.currentTarget).get('page'));
            if (session && Number.isInteger(value) && value >= 1 && value <= pageCount) session.goToPage(value);
          }}
        >
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <Label htmlFor={`${id}-page`}>跳转页码</Label>
            <Input id={`${id}-page`} name="page" type="number" min={1} max={pageCount || 1} defaultValue={1} required />
          </div>
          <Button type="submit" variant="outline" size="sm">
            跳转
          </Button>
        </form>
      </fieldset>

      <fieldset disabled={disabled} className="flex min-w-0 flex-col gap-3">
        <legend className="mb-2 font-medium">缩放与旋转</legend>
        <p className="text-muted-foreground text-sm tabular-nums">
          当前比例：{pageCount ? `${Math.round(scale * 100)}%` : '—'}
        </p>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              if (session) session.setScale(Math.max(0.25, scale / 1.2));
            }}
          >
            缩小
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              if (session) session.setScale(Math.min(4, scale * 1.2));
            }}
          >
            放大
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              if (session) session.setScaleValue('1');
            }}
          >
            100%
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              if (session) session.setScaleValue('page-width');
            }}
          >
            适应宽度
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              if (session) session.setScaleValue('page-fit');
            }}
          >
            适应整页
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              if (session) session.rotate(-90);
            }}
          >
            左转 90°
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              if (session) session.rotate(90);
            }}
          >
            右转 90°
          </Button>
        </div>
      </fieldset>

      <fieldset disabled={disabled} className="flex min-w-0 flex-col gap-3">
        <legend className="mb-2 font-medium">阅读方式</legend>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              if (session) session.setScrollMode(session.scrollModes.VERTICAL);
            }}
          >
            纵向滚动
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              if (session) session.setScrollMode(session.scrollModes.HORIZONTAL);
            }}
          >
            横向滚动
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              if (session) session.setScrollMode(session.scrollModes.PAGE);
            }}
          >
            逐页阅读
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              if (session) session.setSpreadMode(session.spreadModes.NONE);
            }}
          >
            单页布局
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              if (session) session.setSpreadMode(session.spreadModes.ODD);
            }}
          >
            双页布局
          </Button>
        </div>
      </fieldset>

      <fieldset disabled={disabled} className="flex min-w-0 flex-col gap-3">
        <legend className="mb-2 font-medium">文字搜索</legend>
        <form
          className="flex gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            find();
          }}
        >
          <Input
            aria-label="搜索文档文字"
            placeholder="输入关键词"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          <Button type="submit" variant="outline" size="sm" disabled={disabled || !query.trim()}>
            搜索
          </Button>
        </form>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" disabled={disabled || !query.trim()} onClick={() => find(true, true)}>
            上一个结果
          </Button>
          <Button variant="outline" size="sm" disabled={disabled || !query.trim()} onClick={() => find(true)}>
            下一个结果
          </Button>
        </div>
        <p className="text-muted-foreground text-xs">扫描图片中的文字需要 OCR，不能直接搜索。</p>
      </fieldset>

      <fieldset disabled={disabled || saving} className="flex min-w-0 flex-col gap-3">
        <legend className="mb-2 font-medium">下载</legend>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={() => void download(false)}>
            下载原文件
          </Button>
          <Button variant="outline" size="sm" onClick={() => void download(true)}>
            下载填写结果
          </Button>
        </div>
        {saving && (
          <p role="status" className="text-sm">
            正在生成 PDF…
          </p>
        )}
        {message && (
          <p role="status" className="text-sm">
            {message}
          </p>
        )}
      </fieldset>
    </div>
  );
}
