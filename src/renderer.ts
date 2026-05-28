import { HandwritingConfig, PAPER_DIMENSIONS } from './types';

// Simple PRNG to ensure stable handwriting variation until manually re-randomized
let prng = Math.random;
export function splitmix32(a: number) {
  return function () {
    a |= 0;
    a = a + 0x9e3779b9 | 0;
    let t = a ^ a >>> 16;
    t = Math.imul(t, 0x21f0aaad);
    t = t ^ t >>> 15;
    t = Math.imul(t, 0x735a2d97);
    return ((t = t ^ t >>> 15) >>> 0) / 4294967296;
  };
}

export function setSeed(seed: number) {
  prng = splitmix32(seed);
}

export async function renderCanvas(
  canvas: HTMLCanvasElement,
  config: HandwritingConfig,
  scale: number = 1
): Promise<void> {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const width = (config.paperSize === 'Custom' ? config.customWidth : PAPER_DIMENSIONS[config.paperSize].width) * scale;
  const height = (config.paperSize === 'Custom' ? config.customHeight : PAPER_DIMENSIONS[config.paperSize].height) * scale;

  canvas.width = width;
  canvas.height = height;

  // Clear with transparent by default
  ctx.clearRect(0, 0, width, height);

  // Background Fill
  if (config.bgOpacity > 0 || config.bgMode === 'color') {
    ctx.globalAlpha = config.bgOpacity;
    ctx.fillStyle = config.bgColor;
    ctx.fillRect(0, 0, width, height);
    ctx.globalAlpha = 1.0;
  } else if (config.bgMode === 'none') {
    // If saving/showing, let it be transparent. 
    // In UI we might overlay this over a checkerboard.
  } else {
    // For modes that imply paper, fill white if opacity is 1? 
    // Let's rely on user bg opacity setting. Default to 1 for non-transparent.
    ctx.globalAlpha = config.bgOpacity;
    ctx.fillStyle = config.bgColor;
    ctx.fillRect(0, 0, width, height);
    ctx.globalAlpha = 1.0;
  }

  const {
    marginTop,
    marginBottom,
    marginLeft,
    marginRight,
    fontSize,
    lineHeight,
    letterSpacing,
    color,
    fontFamily,
    fontWeight,
  } = config;

  const mt = marginTop * scale;
  const mb = marginBottom * scale;
  const ml = marginLeft * scale;
  const mr = marginRight * scale;
  const fSize = fontSize * scale;
  const lSpacing = letterSpacing * scale;
  const lHeightPx = fSize * lineHeight;

  const drawAreaWidth = width - ml - mr;
  const drawAreaHeight = height - mt - mb;

  // Draw Background Grids
  if (config.bgMode === 'lines') {
    ctx.strokeStyle = config.gridColor;
    ctx.lineWidth = 1 * scale;
    ctx.globalAlpha = config.gridOpacity;
    for (let y = mt + lHeightPx; y < height - mb; y += lHeightPx) {
      ctx.beginPath();
      ctx.moveTo(ml, y);
      ctx.lineTo(width - mr, y);
      ctx.stroke();
    }
  } else if (config.bgMode === 'grid_tian' || config.bgMode === 'grid_mi') {
    ctx.strokeStyle = config.gridColor;
    ctx.globalAlpha = config.gridOpacity;
    
    // Draw cells
    const cellW = fSize + lSpacing;
    const cellH = lHeightPx;

    for (let y = mt; y <= height - mb - cellH + 0.1; y += cellH) {
      for (let x = ml; x <= width - mr - cellW + 0.1; x += cellW) {
        // Outer box
        ctx.lineWidth = 1.5 * scale;
        ctx.strokeRect(x, y, cellW, cellH);
        
        ctx.lineWidth = 0.5 * scale;
        ctx.setLineDash([4 * scale, 4 * scale]);
        
        // Horizontal mid
        ctx.beginPath();
        ctx.moveTo(x, y + cellH/2);
        ctx.lineTo(x + cellW, y + cellH/2);
        ctx.stroke();
        
        // Vertical mid
        ctx.beginPath();
        ctx.moveTo(x + cellW/2, y);
        ctx.lineTo(x + cellW/2, y + cellH);
        ctx.stroke();

        if (config.bgMode === 'grid_mi') {
          // Diagonals
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x + cellW, y + cellH);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(x + cellW, y);
          ctx.lineTo(x, y + cellH);
          ctx.stroke();
        }
        ctx.setLineDash([]);
      }
    }
  }
  ctx.globalAlpha = 1.0;

  // Pre-calculate lines for alignment and wrapping
  const chars = Array.from(config.text);
  const cellW = fSize + lSpacing;
  const cellH = lHeightPx;
  
  const isHoriz = config.textDirection === 'horizontal';
  const inlineAdvance = isHoriz ? cellW : cellH;
  const blockAdvance = isHoriz ? cellH : cellW;
  const maxInline = isHoriz ? drawAreaWidth : drawAreaHeight;
  const maxBlock = isHoriz ? drawAreaHeight : drawAreaWidth;

  const lines: string[][] = [];
  let currentLine: string[] = [];
  let currentLength = 0;

  for (let i = 0; i < chars.length; i++) {
    const char = chars[i];
    if (char === '\n') {
      lines.push(currentLine);
      currentLine = [];
      currentLength = 0;
      continue;
    }
    
    if (currentLength + inlineAdvance > maxInline + 0.1 && currentLine.length > 0) {
      lines.push(currentLine);
      currentLine = [char];
      currentLength = inlineAdvance;
    } else {
      currentLine.push(char);
      currentLength += inlineAdvance;
    }
  }
  if (currentLine.length > 0) {
    lines.push(currentLine);
  }

  // Draw Text
  ctx.fillStyle = color;
  ctx.textBaseline = 'middle';
  
  let blockPos = 0; // relative to start of block direction

  for (const line of lines) {
    if (blockPos > maxBlock) break;

    const lineLength = line.length * inlineAdvance;
    let inlinePos = 0;

    if (config.textAlign === 'center') {
      inlinePos = (maxInline - lineLength) / 2;
    } else if (config.textAlign === 'right') {
      inlinePos = maxInline - lineLength;
    }

    for (const char of line) {
      // Calculate absolute X and Y based on direction
      let curX, curY;
      
      if (isHoriz) {
        curX = ml + inlinePos;
        curY = mt + blockPos;
      } else {
        // Vertical RTL
        curX = width - mr - blockPos - blockAdvance;
        curY = mt + inlinePos;
      }

      // Randomness
      const sVar = 1 + (prng() - 0.5) * config.sizeRandomness * 2;
      const xVar = (prng() - 0.5) * fSize * config.posRandomness;
      const yVar = (prng() - 0.5) * fSize * config.posRandomness;
      const rotVar = (prng() - 0.5) * config.rotRandomness * Math.PI / 4;
      const alphaVar = 1 - (prng() * config.weightRandomness);

      ctx.save();
      // Translate to the absolute center of the logical cell
      const cx = isHoriz ? curX + cellW / 2 : curX + blockAdvance / 2;
      const cy = isHoriz ? curY + cellH / 2 : curY + inlineAdvance / 2;
      
      ctx.translate(cx + xVar, cy + yVar);
      ctx.rotate(rotVar);
      ctx.globalAlpha = alphaVar < 0.2 ? 0.2 : alphaVar;
      ctx.font = `${fontWeight} ${fSize * sVar}px ${fontFamily}`;
      
      // Draw centered on the cell
      ctx.textAlign = 'center';
      ctx.fillText(char, 0, 0);
      ctx.restore();

      inlinePos += inlineAdvance;
    }
    blockPos += blockAdvance;
  }
}

