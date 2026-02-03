export interface ProcessedImage {
  id: string;
  originalFile: File;
  previewUrl: string;
  processedUrl: string | null;
  status: 'pending' | 'processing' | 'done' | 'error';
  name: string;
}

export interface Dimension {
  width: number;
  height: number;
}

export type AspectRatioOption = 
  | '1:1' 
  | '9:16' 
  | '16:9' 
  | '1200x628' 
  | '900x1600';

export interface ProcessingOptions {
  ratio: AspectRatioOption;
  grayscale: boolean;
  mirror: boolean;
}

export interface CropResult {
  blob: Blob;
  url: string;
}