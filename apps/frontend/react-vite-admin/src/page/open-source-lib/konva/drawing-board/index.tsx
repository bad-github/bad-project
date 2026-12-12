import {useRef, useState, type ChangeEvent} from 'react';
import {Button, Input, Label, Switch, Textarea} from '@badnpm/ui';
import {file} from '@workspace/utils';
import DrawingBoard, {type DrawingBoardHandle} from './board';
import {boardSize, useDrawingDocument} from './drawing-model';
import {parseDrawing, serializeDrawing} from './document-json';

type Feedback = {text: string; error?: boolean};

export default function DrawingBoardPage() {
  const {board, restore} = useDrawingDocument();
  const boardRef = useRef<DrawingBoardHandle>(null);
  const [json, setJson] = useState('');
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const fileReadVersion = useRef(0);
  const [pixelRatio, setPixelRatio] = useState(1);
  const [transparent, setTransparent] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [exportFeedback, setExportFeedback] = useState<Feedback | null>(null);

  const restoreJson = (text: string) => {
    try {
      const strokes = parseDrawing(text);
      restore(strokes);
      setFeedback({text: `已恢复 ${strokes.length} 条笔迹，撤销与重做记录已重置。`});
    } catch (error) {
      setFeedback({text: error instanceof Error ? error.message : '恢复文档失败。', error: true});
    }
  };

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.currentTarget;
    const selected = input.files?.[0];
    if (!selected) return;
    input.value = '';
    const version = ++fileReadVersion.current;
    setFeedback({text: `正在读取 ${selected.name}…`});

    try {
      const text = await selected.text();
      // 读取期间选了别的文件或编辑文本时，以最后一次操作为准。
      if (version !== fileReadVersion.current) return;
      setJson(text);
      restoreJson(text);
    } catch {
      if (version === fileReadVersion.current) setFeedback({text: '读取文件失败，请重新选择。', error: true});
    }
  };

  const downloadPng = async () => {
    const drawing = boardRef.current;
    if (!drawing || isExporting) return;

    setIsExporting(true);
    setExportFeedback(null);
    try {
      const blob = await drawing.exportPng(pixelRatio, transparent);
      file.downloadFile(blob, 'konva-drawing.png', {type: blob.type});
      setExportFeedback({text: '已生成 PNG 图片。'});
    } catch (error) {
      setExportFeedback({text: error instanceof Error ? error.message : '导出 PNG 失败。', error: true});
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="space-y-6">
      <DrawingBoard ref={boardRef} {...board} />

      <div className="max-w-160 min-w-0 space-y-6">
        <section className="min-w-0 space-y-3" aria-labelledby="drawing-json-heading">
          <h2 id="drawing-json-heading" className="font-medium">
            JSON 文档
          </h2>
          <p id="drawing-json-help" className="text-muted-foreground text-sm leading-relaxed">
            文档保存版本、逻辑尺寸和按顺序排列的画笔与橡皮轨迹。恢复时先校验，再用笔迹数据重建画布。
          </p>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                fileReadVersion.current++;
                setJson(serializeDrawing(board.strokes));
                setFeedback({text: '已生成当前画布的 JSON。'});
              }}
            >
              生成 JSON
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() =>
                file.downloadFile(serializeDrawing(board.strokes), 'konva-drawing.json', {type: 'application/json'})
              }
            >
              下载 JSON
            </Button>
            <Button
              size="sm"
              disabled={!json.trim()}
              onClick={() => {
                fileReadVersion.current++;
                restoreJson(json);
              }}
            >
              恢复文档
            </Button>
          </div>
          <div className="space-y-2">
            <Label htmlFor="konva-document-file">打开 JSON 文件</Label>
            <Input
              id="konva-document-file"
              type="file"
              accept=".json,application/json"
              className="max-w-sm"
              onChange={handleFileChange}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="konva-document-json">JSON 内容</Label>
            <Textarea
              id="konva-document-json"
              aria-describedby="drawing-json-help"
              rows={8}
              wrap="off"
              spellCheck={false}
              className="max-h-72 font-mono text-xs"
              placeholder="点击“生成 JSON”，或粘贴已保存的文档。"
              value={json}
              onChange={(event) => {
                fileReadVersion.current++;
                setJson(event.target.value);
                setFeedback(null);
              }}
            />
          </div>
          <p role="status" className={feedback?.error ? 'text-destructive text-sm' : 'text-muted-foreground text-sm'}>
            {feedback?.text}
          </p>
        </section>

        <section className="min-w-0 space-y-3" aria-labelledby="drawing-png-heading">
          <h2 id="drawing-png-heading" className="font-medium">
            PNG 图片
          </h2>
          <div className="flex flex-wrap items-center gap-3">
            <div role="group" aria-label="图片倍率" className="flex gap-2">
              {[1, 2].map((ratio) => (
                <Button
                  key={ratio}
                  variant={pixelRatio === ratio ? 'secondary' : 'outline'}
                  size="sm"
                  aria-pressed={pixelRatio === ratio}
                  onClick={() => setPixelRatio(ratio)}
                >
                  {ratio}×
                </Button>
              ))}
            </div>
            <span className="text-muted-foreground text-sm tabular-nums">
              {boardSize.width * pixelRatio} × {boardSize.height * pixelRatio} px
            </span>
          </div>
          <Label className="w-fit">
            <Switch checked={transparent} onCheckedChange={setTransparent} />
            透明背景
          </Label>
          <Button variant="outline" size="sm" disabled={isExporting} onClick={downloadPng}>
            {isExporting ? '正在导出…' : '导出 PNG'}
          </Button>
          <p
            role="status"
            className={exportFeedback?.error ? 'text-destructive text-sm' : 'text-muted-foreground text-sm'}
          >
            {exportFeedback?.text}
          </p>
        </section>
      </div>
    </div>
  );
}
