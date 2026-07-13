interface BrushSizeSelectorProps {
  sizes: number[];
  selectedBrushSize: number;
  onSelectBrushSize: (size: number) => void;
}

export function BrushSizeSelector({ sizes, selectedBrushSize, onSelectBrushSize }: BrushSizeSelectorProps) {
  return (
    <div className="brush-section">
      <div className="brush-options">
        {sizes.map((size) => {
          const isSelected = size === selectedBrushSize;
          return (
            <button
              key={size}
              type="button"
              className={`brush-pill ${isSelected ? 'selected' : ''}`}
              onClick={() => onSelectBrushSize(size)}
            >
              {size}px
            </button>
          );
        })}
      </div>
    </div>
  );
}
