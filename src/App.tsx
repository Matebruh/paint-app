import { useEffect, useMemo, useRef, useState } from 'react';
import type { MouseEvent } from 'react';
import { CanvasBoard } from './components/CanvasBoard';
import { BrushSizeSelector } from './components/BrushSizeSelector';
import { ColorPalette } from './components/ColorPalette';
import { Toolbar } from './components/Toolbar';
import { createHistoryController, type Stroke, type ToolType } from './lib/paintHistory';

export interface PaintColor {
  name: string;
  value: string;
}

export const colors: PaintColor[] = [
  { name: 'Black', value: '#000000' },
  { name: 'White', value: '#ffffff' },
  { name: 'Red', value: '#ff3b30' },
  { name: 'Blue', value: '#007aff' },
  { name: 'Green', value: '#34c759' },
  { name: 'Yellow', value: '#ffcc00' },
  { name: 'Orange', value: '#ff9500' },
  { name: 'Purple', value: '#af52de' },
  { name: 'Brown', value: '#8e4b2e' },
  { name: 'Gray', value: '#808080' },
];

export const brushSizes = [2, 4, 8, 12, 20];

function App() {
  const [selectedColor, setSelectedColor] = useState(colors[0].value);
  const [selectedBrushSize, setSelectedBrushSize] = useState(brushSizes[2]);
  const [tool, setTool] = useState<ToolType>('brush');
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const [canvasSize, setCanvasSize] = useState({ width: 960, height: 640 });
  const [isDrawing, setIsDrawing] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const strokesRef = useRef<Stroke[]>([]);
  const contextRef = useRef<CanvasRenderingContext2D | null>(null);
  const historyRef = useRef<ReturnType<typeof createHistoryController> | null>(null);
  const currentStrokeRef = useRef<Stroke | null>(null);
  const hasPointsRef = useRef(false);

  const selectedColorName = useMemo(
    () => colors.find((color) => color.value === selectedColor)?.name ?? 'Black',
    [selectedColor],
  );

  const drawStroke = (stroke: Stroke, context: CanvasRenderingContext2D) => {
    if (stroke.points.length < 2) {
      const [point] = stroke.points;
      if (!point) {
        return;
      }
      context.beginPath();
      context.arc(point.x, point.y, stroke.size / 2, 0, Math.PI * 2);
      context.fillStyle = stroke.tool === 'eraser' ? '#000000' : stroke.color;
      if (stroke.tool === 'eraser') {
        context.globalCompositeOperation = 'destination-out';
        context.fill();
        context.globalCompositeOperation = 'source-over';
        return;
      }
      context.fill();
      return;
    }

    context.beginPath();
    context.moveTo(stroke.points[0].x, stroke.points[0].y);
    for (let index = 1; index < stroke.points.length; index += 1) {
      context.lineTo(stroke.points[index].x, stroke.points[index].y);
    }

    context.strokeStyle = stroke.tool === 'eraser' ? '#000000' : stroke.color;
    context.lineCap = 'round';
    context.lineJoin = 'round';
    context.lineWidth = stroke.size;

    if (stroke.tool === 'eraser') {
      context.globalCompositeOperation = 'destination-out';
      context.stroke();
      context.globalCompositeOperation = 'source-over';
      return;
    }

    context.stroke();
  };

  const redrawCanvas = () => {
    const canvas = canvasRef.current;
    const context = contextRef.current;
    if (!canvas || !context) {
      return;
    }

    context.clearRect(0, 0, canvas.width, canvas.height);
    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, canvas.width, canvas.height);

    strokesRef.current.forEach((stroke) => drawStroke(stroke, context));
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }

    const context = canvas.getContext('2d');
    if (!context) {
      return;
    }

    contextRef.current = context;
    historyRef.current = createHistoryController([]);

    const resizeCanvas = () => {
      const width = Math.max(320, window.innerWidth - 32);
      const height = Math.max(320, window.innerHeight - 160);
      canvas.width = width;
      canvas.height = height;
      setCanvasSize({ width, height });
      redrawCanvas();
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      const isUndo = (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'z';
      const isRedo = (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'y';

      if (!isUndo && !isRedo) {
        return;
      }

      event.preventDefault();
      const controller = historyRef.current;
      if (!controller) {
        return;
      }

      if (isUndo) {
        const nextState = controller.undo();
        setStrokes(nextState);
        return;
      }

      const nextState = controller.redo();
      setStrokes(nextState);
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  useEffect(() => {
    strokesRef.current = strokes;
    redrawCanvas();
  }, [strokes]);

  const startDrawing = (event: MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    const context = contextRef.current;
    if (!canvas || !context) {
      return;
    }

    event.preventDefault();
    const rect = canvas.getBoundingClientRect();
    const point = {
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
    };

    currentStrokeRef.current = {
      points: [point],
      color: tool === 'eraser' ? '#ffffff' : selectedColor,
      size: tool === 'eraser' ? Math.max(24, selectedBrushSize * 2) : selectedBrushSize,
      tool,
    };
    hasPointsRef.current = false;
    setIsDrawing(true);
  };

  const draw = (event: MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing || !currentStrokeRef.current || !contextRef.current) {
      return;
    }

    const canvas = canvasRef.current;
    const context = contextRef.current;
    if (!canvas || !context) {
      return;
    }

    event.preventDefault();
    const rect = canvas.getBoundingClientRect();
    const point = {
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
    };

    const currentStroke = currentStrokeRef.current;
    currentStroke.points.push(point);
    hasPointsRef.current = true;

    context.clearRect(0, 0, canvas.width, canvas.height);
    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, canvas.width, canvas.height);
    strokesRef.current.forEach((stroke) => drawStroke(stroke, context));
    drawStroke(currentStroke, context);
  };

  const stopDrawing = () => {
    if (!isDrawing) {
      return;
    }

    const controller = historyRef.current;
    const stroke = currentStrokeRef.current;
    if (stroke && hasPointsRef.current && controller) {
      const nextStrokes = [...strokes, stroke];
      controller.recordState(nextStrokes);
      setStrokes(nextStrokes);
    }

    currentStrokeRef.current = null;
    hasPointsRef.current = false;
    setIsDrawing(false);
  };

  const handleUndo = () => {
    const controller = historyRef.current;
    if (!controller) {
      return;
    }

    const nextState = controller.undo();
    setStrokes(nextState);
  };

  const handleRedo = () => {
    const controller = historyRef.current;
    if (!controller) {
      return;
    }

    const nextState = controller.redo();
    setStrokes(nextState);
  };

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }

    const link = document.createElement('a');
    link.download = 'drawing.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  return (
    <div className="app-shell">
      <Toolbar>
        <div className="toolbar-section">
        <div className='toolbar-left'>
            <h2>Paint</h2>
            <button type="button" className="tool-button" onClick={handleDownload}>
              Download
            </button>
        </div>
          <p>
            {selectedColorName} · {selectedBrushSize}px · {tool === 'eraser' ? 'Eraser' : 'Brush'}
          </p>
        </div>
        <div className="toolbar-section controls-group">
          <ColorPalette colors={colors} selectedColor={selectedColor} onSelectColor={setSelectedColor} />
          <BrushSizeSelector sizes={brushSizes} selectedBrushSize={selectedBrushSize} onSelectBrushSize={setSelectedBrushSize} />
          <div className="tool-actions">
            <button type="button" className={`tool-button ${tool === 'brush' ? 'active' : ''}`} onClick={() => setTool('brush')}>
              Brush
            </button>
            <button type="button" className={`tool-button ${tool === 'eraser' ? 'active' : ''}`} onClick={() => setTool('eraser')}>
              Eraser
            </button>
            <button type="button" className="tool-button" onClick={handleUndo}>
              Undo
            </button>
            <button type="button" className="tool-button" onClick={handleRedo}>
              Redo
            </button>
          </div>
        </div>
      </Toolbar>

      <CanvasBoard
        canvasRef={canvasRef}
        width={canvasSize.width}
        height={canvasSize.height}
        onMouseDown={startDrawing}
        onMouseMove={draw}
        onMouseUp={stopDrawing}
        onMouseLeave={stopDrawing}
      />
    </div>
  );
}

export default App;
