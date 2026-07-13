export interface StrokePoint {
  x: number;
  y: number;
}

export type ToolType = 'brush' | 'eraser';

export interface Stroke {
  points: StrokePoint[];
  color: string;
  size: number;
  tool: ToolType;
}

export type HistoryState = Stroke[];

export function createHistoryController(initialState: HistoryState = []) {
  let undoStack: HistoryState[] = [];
  let redoStack: HistoryState[] = [];
  let currentState = initialState;

  const snapshot = () => currentState.map((stroke) => ({
    ...stroke,
    points: stroke.points.map((point) => ({ ...point })),
  }));

  return {
    getState: () => snapshot(),
    setState: (state: HistoryState) => {
      currentState = state.map((stroke) => ({
        ...stroke,
        points: stroke.points.map((point) => ({ ...point })),
      }));
      undoStack = [];
      redoStack = [];
    },
    recordState: (state: HistoryState) => {
      undoStack.push(snapshot());
      currentState = state.map((stroke) => ({
        ...stroke,
        points: stroke.points.map((point) => ({ ...point })),
      }));
      redoStack = [];
    },
    undo: () => {
      if (undoStack.length === 0) {
        return snapshot();
      }

      redoStack.push(snapshot());
      currentState = undoStack.pop() ?? [];
      return snapshot();
    },
    redo: () => {
      if (redoStack.length === 0) {
        return snapshot();
      }

      undoStack.push(snapshot());
      currentState = redoStack.pop() ?? [];
      return snapshot();
    },
  };
}
