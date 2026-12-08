import {useEffect, useRef, useState} from 'react';
import {createPortal} from 'react-dom';
import PdfControls, {type PdfSession} from './controls';
import * as pdfjs from 'pdfjs-dist';
import workerSrc from 'pdfjs-dist/build/pdf.worker.mjs?url';
import type {PDFViewer} from 'pdfjs-dist/web/pdf_viewer.mjs';
import 'pdfjs-dist/web/pdf_viewer.css';

pdfjs.GlobalWorkerOptions.workerSrc = workerSrc;
// 使用 PDF.js 官方资源 URL 参数和默认加载器，资源由 Vite 插件提供。
const resourceBase = `${import.meta.env.BASE_URL}pdfjs/${pdfjs.version}/`;

export default function PdfViewer({file, controlsContainer}: {file: File; controlsContainer: HTMLElement | null}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const pagesRef = useRef<HTMLDivElement>(null);
  const [session, setSession] = useState<PdfSession | null>(null);
  const [scale, setScale] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [pageCount, setPageCount] = useState(0);

  useEffect(() => {
    let cancelled = false;
    let task: pdfjs.PDFDocumentLoadingTask | undefined;
    let viewer: PDFViewer | undefined;
    const controller = new AbortController();

    const open = async () => {
      try {
        // 阅读器依赖主库先初始化 globalThis.pdfjsLib，因此显式按顺序加载。
        const {PDFViewer, PDFLinkService, PDFFindController, EventBus, ScrollMode, SpreadMode} =
          await import('pdfjs-dist/web/pdf_viewer.mjs');
        if (cancelled || !containerRef.current || !pagesRef.current) return;
        const eventBus = new EventBus();
        const linkService = new PDFLinkService({eventBus});
        const findController = new PDFFindController({eventBus, linkService});
        const options = {
          container: containerRef.current,
          viewer: pagesRef.current,
          eventBus,
          linkService,
          findController,
          annotationMode: pdfjs.AnnotationMode.ENABLE_FORMS,
          // 释放阅读器的滚动监听与 ResizeObserver。
          abortSignal: controller.signal,
        };
        viewer = new PDFViewer(options);
        linkService.setViewer(viewer);
        eventBus.on('pagesinit', () => {
          if (cancelled || !viewer?.pdfDocument) return;
          viewer.currentScaleValue = 'page-width';
          setPageCount(viewer.pagesCount);
          const activeViewer = viewer;
          setSession({
            goToPage: (page) => {
              activeViewer.currentPageNumber = page;
            },
            setScale: (scale) => {
              activeViewer.currentScale = scale;
            },
            setScaleValue: (value) => {
              activeViewer.currentScaleValue = value;
            },
            rotate: (delta) => {
              activeViewer.pagesRotation = (activeViewer.pagesRotation + delta + 360) % 360;
            },
            setScrollMode: (mode) => {
              activeViewer.scrollMode = mode;
            },
            setSpreadMode: (mode) => {
              activeViewer.spreadMode = mode;
            },
            viewer,
            document: viewer.pdfDocument,
            eventBus,
            scrollModes: ScrollMode,
            spreadModes: SpreadMode,
          });
        });
        eventBus.on('scalechanging', ({scale}: {scale: number}) => {
          if (!cancelled) setScale(scale);
        });
        eventBus.on('pagechanging', ({pageNumber}: {pageNumber: number}) => {
          if (!cancelled) setPage(pageNumber);
        });
        eventBus.on('pagerendered', ({error: renderError}: {error?: Error}) => {
          if (cancelled) return;
          setLoading(false);
          if (renderError) setError('页面渲染失败，请更换文档或重新选择文件。');
        });
        const data = new Uint8Array(await file.arrayBuffer());
        if (cancelled) return;
        task = pdfjs.getDocument({
          data,
          cMapUrl: `${resourceBase}cmaps/`,
          cMapPacked: true,
          standardFontDataUrl: `${resourceBase}standard_fonts/`,
          wasmUrl: `${resourceBase}wasm/`,
          iccUrl: `${resourceBase}iccs/`,
        });
        // 加密文档明确提示，不让阅读器一直等待密码输入。
        task.onPassword = () => {
          if (!cancelled) {
            setError('该 PDF 需要密码，请先解密后再预览。');
            setLoading(false);
          }
          void task?.destroy();
        };
        const document = await task.promise;
        if (cancelled) return;
        linkService.setDocument(document);
        viewer.setDocument(document);
      } catch {
        if (!cancelled) {
          setError((previous) => previous || '无法打开 PDF，请确认文件完整且格式正确，然后重新选择。');
          setLoading(false);
        }
      }
    };
    void open();
    return () => {
      cancelled = true;
      viewer?.setDocument(null);
      controller.abort();
      void task?.destroy();
    };
  }, [file]);

  const disabled = loading || !!error || pageCount === 0;
  return (
    <section aria-label="PDF 阅读器" className="flex min-w-0 flex-col gap-3">
      {controlsContainer &&
        createPortal(
          <PdfControls
            session={session}
            page={page}
            pageCount={pageCount}
            scale={scale}
            disabled={disabled}
            fileName={file.name}
          />,
          controlsContainer
        )}
      {loading && (
        <p role="status" className="text-muted-foreground text-sm">
          正在加载 PDF…
        </p>
      )}
      {error && (
        <p role="alert" className="text-destructive text-sm">
          {error}
        </p>
      )}
      {/* PDFViewer 要求滚动容器绝对定位，内部页面由官方阅读器管理。 */}
      <div className="relative h-[70vh] min-h-96 overflow-hidden rounded-md border">
        <div ref={containerRef} className="absolute inset-0 overflow-auto bg-neutral-200" aria-busy={loading}>
          <div ref={pagesRef} className="pdfViewer" />
        </div>
      </div>
    </section>
  );
}
