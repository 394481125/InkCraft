import React, { useEffect, useRef, useState } from 'react';
import { HandwritingConfig, PAPER_DIMENSIONS } from '../types';
import { renderCanvas, setSeed } from '../renderer';

interface PreviewProps {
  config: HandwritingConfig;
  seed: number;
}

export const Preview: React.FC<PreviewProps> = ({ config, seed }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // We want to scale the canvas CSS so it fits nicely inside the container,
  // but keep the actual bitmap resolution correct for the paper size.
  const [scale, setScale] = useState(1);
  const [fontsLoaded, setFontsLoaded] = useState(false);

  useEffect(() => {
    document.fonts.ready.then(() => {
      setFontsLoaded(true);
    });
  }, []);

  // Render when config changes
  useEffect(() => {
    if (!canvasRef.current || !containerRef.current) return;

    const paperW = config.paperSize === 'Custom' ? config.customWidth : PAPER_DIMENSIONS[config.paperSize].width;
    const paperH = config.paperSize === 'Custom' ? config.customHeight : PAPER_DIMENSIONS[config.paperSize].height;

    // Determine preview scaling based on container
    const updateScale = () => {
      const container = containerRef.current;
      if (!container) return;
      const padding = 64; // 32px padding on all sides
      const maxW = container.clientWidth - padding;
      const maxH = container.clientHeight - padding;
      
      const scaleW = maxW / paperW;
      const scaleH = maxH / paperH;
      setScale(Math.min(scaleW, scaleH, 1)); // Don't scale up past 100%
    };

    updateScale();
    const observer = new ResizeObserver(updateScale);
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, [config.paperSize, config.customWidth, config.customHeight]);

  useEffect(() => {
    if (!canvasRef.current) return;
    // Set seed consistently before each render pass
    setSeed(seed);
    renderCanvas(canvasRef.current, config, 1); // Render at 1x scale for the internal bitmap
  }, [config, seed, fontsLoaded]);

  return (
    <div ref={containerRef} className="flex-1 bg-zinc-200 rounded-xl relative overflow-hidden flex items-center justify-center shadow-inner p-8">
      {/* Container to center and scale the paper visually without destroying bitmap resolution */}
      <div 
        className="relative shadow-2xl bg-white border border-zinc-200 transition-transform duration-200 ease-out"
        style={{
           transform: `scale(${scale})`,
           transformOrigin: 'center center',
           // Apply a checkerboard background only to the wrapper so transparency is visible
           backgroundImage: config.bgMode === 'none' ? 'linear-gradient(45deg, #e4e4e7 25%, transparent 25%), linear-gradient(135deg, #e4e4e7 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #e4e4e7 75%), linear-gradient(135deg, transparent 75%, #e4e4e7 75%)' : 'none',
           backgroundSize: '20px 20px',
           backgroundPosition: '0 0, 10px 0, 10px -10px, 0px 10px',
        }}
      >
        <canvas
          ref={canvasRef}
          className="pointer-events-none block"
        />
      </div>
      
      {/* Optional Canvas Controls positioned at the bottom if wanted */}
      <div className="absolute bottom-6 flex items-center gap-2">
        <div className="bg-white/90 backdrop-blur rounded-full px-4 py-2 border border-zinc-200 flex items-center gap-4 shadow-lg text-sm text-zinc-500">
           <span>Scale: {Math.round(scale * 100)}%</span>
        </div>
      </div>
    </div>
  );
};
