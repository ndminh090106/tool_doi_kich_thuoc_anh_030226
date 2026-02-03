import { AspectRatioOption, CropResult } from '../types';

export const processImage = async (
  file: File,
  ratio: AspectRatioOption,
  grayscale: boolean,
  mirror: boolean
): Promise<CropResult> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(url);
      
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');

      if (!ctx) {
        reject(new Error('Could not get canvas context'));
        return;
      }

      // Calculate Target Dimensions
      let targetWidth = 0;
      let targetHeight = 0;

      // Logic to determine output size based on input image and selection
      // If it's a specific resolution (e.g., 1200x628), use it.
      // If it's a ratio (e.g., 1:1), maintain largest possible quality based on source.
      
      if (ratio === '1200x628') {
        targetWidth = 1200;
        targetHeight = 628;
      } else if (ratio === '900x1600') {
        targetWidth = 900;
        targetHeight = 1600;
      } else {
        // Ratio based logic
        const sourceMin = Math.min(img.width, img.height);
        
        if (ratio === '1:1') {
          targetWidth = sourceMin;
          targetHeight = sourceMin;
        } else if (ratio === '16:9') {
          // Find the largest 16:9 rect that fits
          if (img.width / img.height > 16 / 9) {
             // Image is wider than 16:9
             targetHeight = img.height;
             targetWidth = img.height * (16/9);
          } else {
             // Image is taller than 16:9
             targetWidth = img.width;
             targetHeight = img.width * (9/16);
          }
        } else if (ratio === '9:16') {
           if (img.width / img.height > 9 / 16) {
             targetHeight = img.height;
             targetWidth = img.height * (9/16);
           } else {
             targetWidth = img.width;
             targetHeight = img.width * (16/9);
           }
        }
      }

      // Ensure dimensions are integers
      targetWidth = Math.floor(targetWidth);
      targetHeight = Math.floor(targetHeight);

      canvas.width = targetWidth;
      canvas.height = targetHeight;

      // Smart Center Crop Calculation
      // We want to fill the target dimension completely (cover)
      const scale = Math.max(targetWidth / img.width, targetHeight / img.height);
      const x = (targetWidth / scale - img.width) / 2;
      const y = (targetHeight / scale - img.height) / 2;

      // Apply Filters
      if (grayscale) {
        ctx.filter = 'grayscale(100%)';
      }

      // Apply Mirroring
      ctx.save();
      if (mirror) {
        ctx.translate(targetWidth, 0);
        ctx.scale(-1, 1);
      }

      // Draw Image
      ctx.drawImage(
        img,
        x, y, img.width, img.height, // Source coords (slightly simplified logic via scale below)
        0, 0, targetWidth / (mirror ? -1 : 1), targetHeight // Destination coords
      );
      
      // We need to actually draw it correctly with the scale logic calculated above
      // Reset transform for a moment to clear rect if needed, but 'save' handles it.
      ctx.restore();
      
      // Re-do draw for clarity with transform support
      ctx.save();
       if (grayscale) {
        ctx.filter = 'grayscale(100%)';
      }
      if (mirror) {
        ctx.translate(targetWidth, 0);
        ctx.scale(-1, 1);
      }
      
      // Drawing logic for "Cover" fit
      ctx.drawImage(
        img, 
        0, 0, img.width, img.height,
        x * scale, y * scale, img.width * scale, img.height * scale
      );
      
      ctx.restore();

      canvas.toBlob((blob) => {
        if (!blob) {
          reject(new Error('Canvas to Blob failed'));
          return;
        }
        const newUrl = URL.createObjectURL(blob);
        resolve({ blob, url: newUrl });
      }, 'image/jpeg', 0.95);
    };

    img.onerror = () => reject(new Error('Failed to load image'));
    img.src = url;
  });
};