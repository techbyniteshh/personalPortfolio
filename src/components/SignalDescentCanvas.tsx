import React, { useEffect, useRef } from 'react';

interface SignalDescentCanvasProps {
  progress: number; // 0.0 to 1.0 (lerped scroll progress)
  className?: string;
}

export const SignalDescentCanvas: React.FC<SignalDescentCanvasProps> = ({
  progress,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let time = 0;

    const render = () => {
      time += 0.018;
      const width = (canvas.width = canvas.parentElement?.clientWidth || window.innerWidth);
      const height = (canvas.height = canvas.parentElement?.clientHeight || window.innerHeight);

      ctx.clearRect(0, 0, width, height);

      const cx = width * 0.5;
      const cy = height * 0.5;

      // 1. Wide Signal Network Grid (Dominant at progress 0.0 -> 0.4)
      const wideAlpha = Math.max(0, 1 - progress * 2.2);
      if (wideAlpha > 0.01) {
        ctx.save();
        ctx.strokeStyle = `rgba(255, 255, 255, ${(0.04 * wideAlpha).toFixed(3)})`;
        ctx.lineWidth = 1;

        const gridSize = 64;
        const startX = (cx % gridSize);
        const startY = (cy % gridSize);

        for (let x = startX; x < width; x += gridSize) {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, height);
          ctx.stroke();
        }

        for (let y = startY; y < height; y += gridSize) {
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(width, y);
          ctx.stroke();
        }

        // Signal Node Crosshairs
        ctx.fillStyle = `rgba(255, 138, 36, ${(0.35 * wideAlpha).toFixed(3)})`;
        for (let x = startX; x < width; x += gridSize * 2) {
          for (let y = startY; y < height; y += gridSize * 2) {
            if ((x + y) % (gridSize * 4) === 0) {
              const pulse = Math.sin(time * 2 + (x + y) * 0.05) * 2;
              ctx.fillRect(x - 1.5, y - 1.5, 3 + pulse, 3 + pulse);
            }
          }
        }
        ctx.restore();
      }

      // 2. Converging Circuit Traces (Dominant at progress 0.2 -> 0.8)
      const traceAlpha = Math.sin(Math.min(1, Math.max(0, progress)) * Math.PI);
      if (traceAlpha > 0.01) {
        ctx.save();
        const traceCount = 18;
        for (let i = 0; i < traceCount; i++) {
          const angle = (i / traceCount) * Math.PI * 2;
          const outerDist = Math.max(width, height) * (0.8 - progress * 0.4);
          const innerDist = 60 + (1 - progress) * 140;

          const startX = cx + Math.cos(angle) * outerDist;
          const startY = cy + Math.sin(angle) * outerDist;

          // Orthogonal circuit turn point
          const midX = cx + Math.cos(angle) * (innerDist + 80);
          const midY = cy + Math.sin(angle) * (innerDist + 80);

          const endX = cx + Math.cos(angle) * innerDist;
          const endY = cy + Math.sin(angle) * innerDist;

          ctx.beginPath();
          ctx.moveTo(startX, startY);
          ctx.lineTo(midX, midY);
          ctx.lineTo(endX, endY);

          ctx.strokeStyle = `rgba(255, 138, 36, ${(0.18 * traceAlpha).toFixed(3)})`;
          ctx.lineWidth = 1.2;
          ctx.stroke();

          // High-frequency telemetry packets traveling along trace
          const packetPhase = (time * 1.5 + i * 0.35) % 1;
          const packetX = startX + (endX - startX) * packetPhase;
          const packetY = startY + (endY - startY) * packetPhase;

          ctx.beginPath();
          ctx.arc(packetX, packetY, 2, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 255, 255, ${(0.8 * traceAlpha).toFixed(3)})`;
          ctx.shadowColor = '#FF8A24';
          ctx.shadowBlur = 8;
          ctx.fill();
        }
        ctx.restore();
      }

      // 3. Central Socket Impact & Radial Rings (Dominant at progress 0.6 -> 1.0)
      const socketAlpha = Math.max(0, (progress - 0.5) * 2);
      if (socketAlpha > 0.01) {
        ctx.save();
        const ringCount = 3;
        for (let r = 0; r < ringCount; r++) {
          const ringRadius = 45 + r * 35 + Math.sin(time * 3 + r) * 6;
          ctx.beginPath();
          ctx.arc(cx, cy, ringRadius, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(255, 138, 36, ${(0.22 * socketAlpha).toFixed(3)})`;
          ctx.lineWidth = 1;
          ctx.setLineDash([4, 8]);
          ctx.stroke();
        }

        // Radial core glow
        const radialGrad = ctx.createRadialGradient(cx, cy, 5, cx, cy, 180);
        radialGrad.addColorStop(0, `rgba(255, 138, 36, ${(0.24 * socketAlpha).toFixed(3)})`);
        radialGrad.addColorStop(0.5, `rgba(255, 138, 36, ${(0.08 * socketAlpha).toFixed(3)})`);
        radialGrad.addColorStop(1, 'rgba(7, 9, 13, 0)');
        ctx.fillStyle = radialGrad;
        ctx.fillRect(cx - 200, cy - 200, 400, 400);

        ctx.restore();
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [progress]);

  return (
    <canvas
      ref={canvasRef}
      className={`absolute inset-0 w-full h-full pointer-events-none ${className}`}
      aria-hidden="true"
    />
  );
};
