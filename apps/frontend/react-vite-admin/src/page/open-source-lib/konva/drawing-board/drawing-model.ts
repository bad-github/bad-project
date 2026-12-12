import {useReducer} from 'react';

export type Tool = 'pen' | 'eraser';
export type StrokeData = {tool: Tool; color: string; width: number; points: number[]};
export type Stroke = StrokeData & {id: number};

export const boardSize = {width: 640, height: 384} as const;

type DrawingHistory = {past: Stroke[][]; present: Stroke[]; future: Stroke[][]; nextId: number; revision: number};
type Action =
  | {type: 'append'; stroke: StrokeData; revision: number}
  | {type: 'load'; strokes: StrokeData[]}
  | {type: 'clear'}
  | {type: 'undo'}
  | {type: 'redo'};

const initialHistory: DrawingHistory = {past: [], present: [], future: [], nextId: 1, revision: 0};

function historyReducer(state: DrawingHistory, action: Action): DrawingHistory {
  const {past, present, future} = state;

  if (action.type === 'load') {
    return {
      ...initialHistory,
      present: action.strokes.map((stroke, index) => ({...stroke, id: index + 1})),
      nextId: action.strokes.length + 1,
      revision: state.revision + 1,
    };
  }

  if (action.type === 'undo') {
    const previous = past.at(-1);
    if (!previous) return state;
    return {...state, past: past.slice(0, -1), present: previous, future: [present, ...future]};
  }

  if (action.type === 'redo') {
    const next = future[0];
    if (!next) return state;
    return {...state, past: [...past, present], present: next, future: future.slice(1)};
  }

  if (action.type === 'clear' && present.length === 0) return state;
  // 恢复期间，来自上一份文档的抬笔事件不能追加到新文档里。
  if (action.type === 'append' && action.revision !== state.revision) return state;

  // 历史快照使用新的数组，共享已完成的笔画对象。
  const next = action.type === 'append' ? [...present, {...action.stroke, id: state.nextId}] : [];
  return {
    ...state,
    past: [...past, present],
    present: next,
    future: [],
    nextId: action.type === 'append' ? state.nextId + 1 : state.nextId,
  };
}

export function useDrawingDocument() {
  const [state, dispatch] = useReducer(historyReducer, initialHistory);

  return {
    board: {
      strokes: state.present,
      revision: state.revision,
      onAppendStroke: (stroke: StrokeData) => dispatch({type: 'append', stroke, revision: state.revision}),
      onClear: () => dispatch({type: 'clear'}),
      history: {
        undoCount: state.past.length,
        redoCount: state.future.length,
        onUndo: () => dispatch({type: 'undo'}),
        onRedo: () => dispatch({type: 'redo'}),
      },
    },
    restore: (strokes: StrokeData[]) => dispatch({type: 'load', strokes}),
  };
}
