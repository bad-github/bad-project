import {useEffect, useState, type FormEvent} from 'react';
import {Image as KonvaImage, Layer, Stage} from 'react-konva';
import {useMeasure} from 'react-use';
import {Button, Input, Label} from '@badnpm/ui';
import squareImage from '@/assets/image/avatar_light.webp';
import landscapeImage from '@/assets/image/tiptap-ui-placeholder-image.jpg';

const samples = [
  {label: '横向样图', src: landscapeImage},
  {label: '方形样图', src: squareImage},
  {label: '失败示例', src: `${import.meta.env.BASE_URL}konva-example-missing.png`},
];

type ImageRequest = {src: string};
type ImageResult = {request: ImageRequest; image: HTMLImageElement | null};

export default function Images() {
  const [request, setRequest] = useState<ImageRequest>({src: landscapeImage});
  const [result, setResult] = useState<ImageResult | null>(null);
  const [containerRef, size] = useMeasure<HTMLDivElement>();
  const width = Math.floor(size.width);
  const height = Math.floor(size.height);

  useEffect(() => {
    const image = new window.Image();
    image.crossOrigin = 'anonymous';
    image.onload = () => setResult({request, image: image.naturalWidth > 0 && image.naturalHeight > 0 ? image : null});
    image.onerror = () => setResult({request, image: null});
    image.src = request.src;

    return () => {
      image.onload = null;
      image.onerror = null;
    };
  }, [request]);

  // 切换或重试时只读取本次请求的结果，旧图会立即从画布移除。
  const current = result?.request === request ? result : null;
  const image = current?.image;
  const scale = image ? Math.min(width / image.naturalWidth, height / image.naturalHeight) : 0;
  const displayWidth = image ? image.naturalWidth * scale : 0;
  const displayHeight = image ? image.naturalHeight * scale : 0;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const src = new FormData(event.currentTarget).get('image-url');
    if (typeof src === 'string') setRequest({src});
  };

  return (
    <div className="@container space-y-5">
      <p className="text-muted-foreground max-w-prose text-sm leading-relaxed">
        切换图片资源，观察加载、失败和重试。加载成功后，图片会在画布中等比缩放并居中。
      </p>

      <div className="grid min-w-0 gap-6 @5xl:grid-cols-[minmax(0,1fr)_18rem]">
        <section className="min-w-0 space-y-3" aria-labelledby="images-preview-heading">
          <div className="flex flex-wrap items-center gap-3">
            <h2 id="images-preview-heading" className="font-medium">
              图片预览
            </h2>
            <div role="group" aria-label="图片样例" className="flex flex-wrap gap-2">
              {samples.map(({label, src}) => (
                <Button
                  key={src}
                  variant={request.src === src ? 'secondary' : 'outline'}
                  size="sm"
                  aria-pressed={request.src === src}
                  onClick={() => setRequest({src})}
                >
                  {label}
                </Button>
              ))}
            </div>
          </div>

          <div
            ref={containerRef}
            role="region"
            aria-label="图片画布"
            className="bg-muted relative h-80 w-full overflow-hidden rounded-xl border"
          >
            {image && scale > 0 ? (
              <div className="absolute inset-0" aria-hidden="true">
                <Stage width={width} height={height}>
                  <Layer listening={false}>
                    <KonvaImage
                      image={image}
                      x={(width - displayWidth) / 2}
                      y={(height - displayHeight) / 2}
                      width={displayWidth}
                      height={displayHeight}
                    />
                  </Layer>
                </Stage>
              </div>
            ) : null}

            {!image ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-4 text-center text-sm">
                {current ? (
                  <>
                    <div aria-hidden="true" className="space-y-1">
                      <p className="font-medium">图片加载失败</p>
                      <p className="text-muted-foreground">检查图片地址或服务器的 CORS 配置。</p>
                    </div>
                    <Button variant="outline" size="sm" onClick={() => setRequest({src: request.src})}>
                      重试
                    </Button>
                  </>
                ) : (
                  <p className="text-muted-foreground" aria-hidden="true">
                    图片加载中…
                  </p>
                )}
              </div>
            ) : null}
          </div>
          <p className={image ? 'text-muted-foreground text-sm tabular-nums' : 'sr-only'} role="status">
            {image
              ? `原图 ${image.naturalWidth} × ${image.naturalHeight} px，画布内 ${Math.round(displayWidth)} × ${Math.round(displayHeight)} px`
              : current
                ? '图片加载失败。检查图片地址或服务器的 CORS 配置。'
                : '图片加载中…'}
          </p>
        </section>

        <section className="min-w-0 space-y-3" aria-labelledby="image-source-heading">
          <h2 id="image-source-heading" className="font-medium">
            加载自定义图片
          </h2>
          <form className="space-y-2" onSubmit={handleSubmit}>
            <Label htmlFor="konva-image-url">图片 URL</Label>
            <Input
              id="konva-image-url"
              name="image-url"
              type="url"
              pattern="[Hh][Tt][Tt][Pp][Ss]?://.+"
              title="请输入以 https:// 或 http:// 开头的图片地址"
              placeholder="https://example.com/image.png"
              required
            />
            <Button variant="outline" size="sm" type="submit">
              加载图片
            </Button>
          </form>
          <p className="text-muted-foreground text-sm leading-relaxed">
            <code>Konva.Image</code> 接收加载完成的图片对象。请求跨域图片时，服务器需返回允许当前站点的 CORS 响应头。
          </p>
        </section>
      </div>
    </div>
  );
}
