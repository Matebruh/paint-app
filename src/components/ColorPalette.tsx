export interface PaintColor {
  name: string;
  value: string;
}

interface ColorPaletteProps {
  colors: PaintColor[];
  selectedColor: string;
  onSelectColor: (color: string) => void;
}

export function ColorPalette({ colors, selectedColor, onSelectColor }: ColorPaletteProps) {
  return (
    <div className="palette-section">
      <div className="color-grid">
        {colors.map((color) => {
          const isSelected = selectedColor === color.value;
          return (
            <button
              key={color.value}
              type="button"
              className={`color-swatch ${isSelected ? 'selected' : ''}`}
              style={{ backgroundColor: color.value }}
              aria-label={color.name}
              title={color.name}
              onClick={() => onSelectColor(color.value)}
            />
          );
        })}
      </div>
    </div>
  );
}
