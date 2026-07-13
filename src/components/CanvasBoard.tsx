import type { MouseEvent, ReactNode, RefObject } from 'react';

interface CanvasBoardProps {
  canvasRef: RefObject<HTMLCanvasElement | null>;
  width: number;
  height: number;
  onMouseDown: (event: MouseEvent<HTMLCanvasElement>) => void;
  onMouseMove: (event: MouseEvent<HTMLCanvasElement>) => void;
  onMouseUp: () => void;
  onMouseLeave: () => void;
  children?: ReactNode;
}

export function CanvasBoard({
  canvasRef,
  width,
  height,
  onMouseDown,
  onMouseMove,
  onMouseUp,
  onMouseLeave,
  children,
}: CanvasBoardProps) {
  return (
    <main className="canvas-area">
      <canvas
        ref={canvasRef}
        width={width}
        height={height}
        onMouseDown={onMouseDown}
        onMouseMove={onMouseMove}
        onMouseUp={onMouseUp}
        onMouseLeave={onMouseLeave}
      />
      {children}
    </main>
  );
}
