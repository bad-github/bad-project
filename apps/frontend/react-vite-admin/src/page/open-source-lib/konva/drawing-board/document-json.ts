import {z} from 'zod';
import {boardSize, type StrokeData} from './drawing-model';

const schemaVersion = 1;
const documentSchema = z.object({
  schemaVersion: z.literal(schemaVersion),
  width: z.literal(boardSize.width),
  height: z.literal(boardSize.height),
  strokes: z.array(
    z.object({
      tool: z.enum(['pen', 'eraser']),
      color: z.string().regex(/^#[0-9a-f]{6}$/i),
      width: z.number().finite().positive(),
      points: z
        .array(z.number().finite())
        .min(2)
        .refine((points) => points.length % 2 === 0),
    })
  ),
});

export function serializeDrawing(strokes: StrokeData[]) {
  // 顺序决定橡皮的合成结果，画布节点与 React 使用的键由数据重新生成。
  return JSON.stringify(
    {
      schemaVersion,
      ...boardSize,
      strokes: strokes.map(({tool, color, width, points}) => ({tool, color, width, points})),
    },
    null,
    2
  );
}

export function parseDrawing(json: string): StrokeData[] {
  let data: unknown;
  try {
    data = JSON.parse(json);
  } catch {
    throw new Error('无法读取 JSON，请检查文本格式。');
  }

  const result = documentSchema.safeParse(data);
  if (!result.success) {
    const path = result.error.issues[0]?.path.join('.');
    throw new Error(path ? `文档字段 ${path} 无效。` : '文档必须是 JSON 对象。');
  }

  return result.data.strokes;
}
