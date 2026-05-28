import { jsPDF } from 'jspdf';
import { HandwritingConfig, PAPER_DIMENSIONS } from '../types';
import { renderCanvas, setSeed } from '../renderer';

export async function exportDocument(
  config: HandwritingConfig,
  format: 'png' | 'pdf' | 'jpg' | 'png-transparent',
  seed: number
) {
  // Create an off-screen canvas at higher resolution for crisp output
  const tempCanvas = document.createElement('canvas');
  // 2x scale for retina quality export
  const scale = 2; 

  setSeed(seed);
  
  // Create a copy of config. If format is png-transparent, override bgMode.
  const renderConfig = { ...config };
  if (format === 'png-transparent') {
     renderConfig.bgMode = 'none';
     renderConfig.bgOpacity = 0;
  } else if (format === 'jpg') {
     // JPG doesn't support transparency, force white background if transparent
     if (renderConfig.bgMode === 'none' || renderConfig.bgOpacity === 0) {
        renderConfig.bgMode = 'color';
        renderConfig.bgColor = '#ffffff';
        renderConfig.bgOpacity = 1;
     }
  }

  await renderCanvas(tempCanvas, renderConfig, scale);

  const paperW = config.paperSize === 'Custom' ? config.customWidth : PAPER_DIMENSIONS[config.paperSize].width;
  const paperH = config.paperSize === 'Custom' ? config.customHeight : PAPER_DIMENSIONS[config.paperSize].height;

  if (format === 'pdf') {
    const pdf = new jsPDF({
      orientation: paperW > paperH ? 'landscape' : 'portrait',
      unit: 'px',
      format: [paperW, paperH] // using 1x format size for standard logical sizing in PDF
    });

    // Add image. Compress slightly for size.
    const imgData = tempCanvas.toDataURL('image/jpeg', 0.95);
    pdf.addImage(imgData, 'JPEG', 0, 0, paperW, paperH);
    pdf.save('inkflow-handwrite.pdf');
  } else {
    // Generate blob and download for images
    const mimeType = format === 'jpg' ? 'image/jpeg' : 'image/png';
    const filename = `inkflow-handwrite.${format === 'png-transparent' ? 'png' : format}`;
    
    const dataUrl = tempCanvas.toDataURL(mimeType, 0.95);
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
}
