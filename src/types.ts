export type PaperSize = 'A4' | 'A5' | 'B5' | 'Custom';
export type BackgroundMode = 'none' | 'color' | 'lines' | 'grid_tian' | 'grid_mi';
export type ExportFormat = 'png' | 'pdf' | 'jpg';

export interface HandwritingConfig {
  text: string;
  fontFamily: string;
  fontSize: number;
  lineHeight: number;
  letterSpacing: number;
  color: string;
  fontWeight: number;
  
  // Randomness/Noise
  sizeRandomness: number; // 0-1
  posRandomness: number;  // 0-1
  rotRandomness: number;  // 0-1
  weightRandomness: number; // 0-1 to simulate pressure

  // Layout
  paperSize: PaperSize;
  customWidth: number;
  customHeight: number;
  marginTop: number;
  marginBottom: number;
  marginLeft: number;
  marginRight: number;
  textAlign: 'left' | 'center' | 'right';
  textDirection: 'horizontal' | 'vertical';

  // Background
  bgMode: BackgroundMode;
  bgColor: string;
  gridColor: string;
  gridOpacity: number;
  bgOpacity: number;
}

export const DEFAULT_CONFIG: HandwritingConfig = {
  text: '登鹳雀楼\n白日依山尽，\n黄河入海流。\n欲穷千里目，\n更上一层楼。',
  fontFamily: '"Zhi Mang Xing", cursive',
  fontSize: 48,
  lineHeight: 1.5,
  letterSpacing: 0,
  color: '#222222',
  fontWeight: 400,

  sizeRandomness: 0,
  posRandomness: 0,
  rotRandomness: 0,
  weightRandomness: 0,

  paperSize: 'A4',
  customWidth: 1200,
  customHeight: 1600,
  marginTop: 100,
  marginBottom: 100,
  marginLeft: 100,
  marginRight: 100,
  textAlign: 'left',
  textDirection: 'horizontal',

  bgMode: 'none',
  bgColor: '#ffffff',
  gridColor: '#e5e7eb',
  gridOpacity: 0.8,
  bgOpacity: 0.0, // For transparent export
};

export const PRESET_FONTS = [
  // Local fonts specifically requested (requires local installation)
  { label: '上首鸿志手写体 (需本地安装)', value: '"上首鸿志手写体", "Zhi Mang Xing", cursive' },
  { label: '字小魂清风体 (需本地安装)', value: '"字小魂清风体", "Ma Shan Zheng", cursive' },
  { label: '张维镜手写楷书 (需本地安装)', value: '"张维镜手写楷书", "Long Cang", cursive' },
  
  // Chinese Web Fonts (Online/Loaded)
  { label: '柳建毛草 - 草书 (Web)', value: '"Liu Jian Mao Cao", cursive' },
  { label: '只莽行书 - 行草 (Web)', value: '"Zhi Mang Xing", cursive' },
  { label: '马善政毛笔 - 楷书 (Web)', value: '"Ma Shan Zheng", cursive' },
  { label: '龙藏体 - 行楷 (Web)', value: '"Long Cang", cursive' },
  { label: '站酷小魏体 - 楷体 (Web)', value: '"ZCOOL XiaoWei", serif' },
  { label: '站酷快乐体 - 手绘粗笔 (Web)', value: '"ZCOOL KuaiLe", cursive' },
  { label: '站酷庆科黄油 - 马克笔 (Web)', value: '"ZCOOL QingKe HuangYou", cursive' },
  
  // English Web Fonts
  { label: 'Caveat - 英文手写', value: '"Caveat", cursive' },
  { label: 'Dancing Script - 英文连笔', value: '"Dancing Script", cursive' },
  { label: 'Pacifico - 英文粗笔', value: '"Pacifico", cursive' },

  // Standard System Fallbacks
  { label: '系统行草 (System Cursive)', value: 'cursive, STXingkai, "Xingkai SC", "华文行楷"' },
  { label: '系统楷体 (System KaiTi)', value: 'STKaiti, "Kaiti SC", "KaiTi", "楷体", serif' }
];

export const PAPER_DIMENSIONS: Record<PaperSize, { width: number; height: number }> = {
  'A4': { width: 1240, height: 1754 }, // 150 DPI
  'A5': { width: 874, height: 1240 },
  'B5': { width: 1039, height: 1456 },
  'Custom': { width: 1200, height: 1600 },
};
