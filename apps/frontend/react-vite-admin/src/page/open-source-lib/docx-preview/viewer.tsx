import {useEffect, useRef, useState} from 'react';
import {renderAsync} from 'docx-preview';
import type {PreviewOptions} from './options';

export default function DocxViewer({file, options, zoom}: {file: File; options: PreviewOptions; zoom: number}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLIFrameElement | null>(null);
  const zoomRef = useRef(zoom);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');

  useEffect(() => {
    zoomRef.current = zoom;
    const body = frameRef.current?.contentDocument?.body;
    if (body) body.style.zoom = String(zoom);
  }, [zoom]);

  useEffect(() => {
    let cancelled = false;
    // 独立文档隔离后台的全局 CSS；沙箱仅允许父页面访问，不允许文档脚本执行。
    const frame = document.createElement('iframe');
    frame.title = 'DOCX 文档预览';
    frame.setAttribute('sandbox', 'allow-same-origin');
    frame.className = 'h-[70vh] min-h-96 w-full border-0';
    frame.style.visibility = 'hidden';
    frameRef.current = frame;
    frame.onload = async () => {
      if (cancelled) return;
      try {
        const document = frame.contentDocument;
        if (!document) throw new Error('无法初始化预览容器');
        document.body.style.zoom = String(zoomRef.current);
        await renderAsync(file, document.body, document.head, {
          ...options,
          // 使用内嵌资源，无需维护图片、字体的 Blob URL。
          useBase64URL: true,
          renderAltChunks: false,
        });
        if (!cancelled) {
          frame.style.visibility = 'visible';
          setStatus('ready');
        }
      } catch {
        if (!cancelled) setStatus('error');
      }
    };
    frame.srcdoc =
      '<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><style>body{margin:0;background:white;color:#111827}</style></head><body></body></html>';
    hostRef.current?.replaceChildren(frame);
    return () => {
      cancelled = true;
      frame.onload = null;
      frame.remove();
      frameRef.current = null;
    };
  }, [file, options]);

  return (
    <section aria-label="DOCX 预览" aria-busy={status === 'loading'} className="flex shrink-0 flex-col gap-3">
      {status === 'loading' && (
        <p role="status" className="text-muted-foreground text-sm">
          正在解析 DOCX…
        </p>
      )}
      {status === 'error' && (
        <p role="alert" className="text-destructive text-sm">
          预览失败，请确认文件是有效且未加密的 DOCX，然后重新选择。
        </p>
      )}
      <div ref={hostRef} hidden={status === 'error'} className="overflow-hidden rounded-md border" />
    </section>
  );
}
