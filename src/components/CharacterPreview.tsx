import { useEffect, useRef } from 'react';
import { drawCharacter } from '../game/renderer';
import { ArchetypeId } from '../game/types';

interface CharacterPreviewProps {
  archetypeId: ArchetypeId;
  skinIndex: number;
}

export function CharacterPreview({
  archetypeId,
  skinIndex,
}: CharacterPreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const logicalW = 220;
    const logicalH = 128;
    canvas.width = logicalW * dpr;
    canvas.height = logicalH * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    ctx.clearRect(0, 0, logicalW, logicalH);
    drawCharacter(ctx, logicalW / 2, 74, archetypeId, skinIndex, 1.02, true, 0, 0);
  }, [archetypeId, skinIndex]);

  return (
    <canvas
      ref={canvasRef}
      style={{ width: 220, height: 128 }}
      className="mx-auto block"
      aria-label="Selected hooper preview"
    />
  );
}
