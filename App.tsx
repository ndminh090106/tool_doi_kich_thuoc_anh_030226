import React, { useState, useEffect } from 'react';
import JSZip from 'jszip';
import saveAs from 'file-saver';
import { Sidebar } from './components/Sidebar';
import { ImageGrid } from './components/ImageGrid';
import { ProcessedImage, ProcessingOptions } from './types';
import { processImage } from './services/imageProcessor';

export default function App() {
  const [images, setImages] = useState<ProcessedImage[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [options, setOptions] = useState<ProcessingOptions>({
    ratio: '1:1',
    grayscale: false,
    mirror: false
  });

  const handleUpload = (fileList: FileList) => {
    const newImages: ProcessedImage[] = Array.from(fileList)
      .filter(file => file.type.startsWith('image/'))
      .map(file => ({
        id: Math.random().toString(36).substring(7),
        originalFile: file,
        previewUrl: URL.createObjectURL(file),
        processedUrl: null,
        status: 'pending',
        name: file.name
      }));
    
    setImages(prev => [...prev, ...newImages]);
  };

  const handleReset = () => {
    // Revoke object URLs to avoid memory leaks
    images.forEach(img => {
      URL.revokeObjectURL(img.previewUrl);
      if (img.processedUrl) URL.revokeObjectURL(img.processedUrl);
    });
    setImages([]);
    setIsProcessing(false);
  };

  const handleProcess = async () => {
    if (images.length === 0) return;
    
    setIsProcessing(true);

    // Process sequentially to keep UI responsive (or allow parallel with Promise.all for small batches)
    // For large batches, a queue is better, but here we'll do map with async
    
    const processingPromises = images.map(async (img) => {
      // Set to processing
      setImages(prev => prev.map(p => p.id === img.id ? { ...p, status: 'processing' } : p));

      try {
        const result = await processImage(
          img.originalFile, 
          options.ratio, 
          options.grayscale, 
          options.mirror
        );

        setImages(prev => prev.map(p => p.id === img.id ? { 
          ...p, 
          processedUrl: result.url,
          status: 'done' 
        } : p));
      } catch (error) {
        console.error("Error processing image", img.name, error);
        setImages(prev => prev.map(p => p.id === img.id ? { ...p, status: 'error' } : p));
      }
    });

    await Promise.all(processingPromises);
    setIsProcessing(false);
  };

  const handleDownloadZip = async () => {
    const zip = new JSZip();
    const processedImages = images.filter(img => img.status === 'done' && img.processedUrl);
    
    if (processedImages.length === 0) return;

    // Create a folder inside the zip
    const folderName = `processed_${options.ratio}_${new Date().getTime()}`;
    const imgFolder = zip.folder(folderName);

    if (!imgFolder) return;

    // Add files to zip
    for (const img of processedImages) {
        if (!img.processedUrl) continue;
        
        // Fetch the blob from the object URL
        const response = await fetch(img.processedUrl);
        const blob = await response.blob();
        
        // Construct new filename
        const parts = img.name.split('.');
        const ext = parts.pop();
        const name = parts.join('.');
        const newName = `${name}_${options.ratio}${options.grayscale ? '_bw' : ''}.${ext}`;
        
        imgFolder.file(newName, blob);
    }

    const content = await zip.generateAsync({ type: "blob" });
    saveAs(content, `${folderName}.zip`);
  };

  // Cleanup effect
  useEffect(() => {
    return () => {
       images.forEach(img => {
        URL.revokeObjectURL(img.previewUrl);
        if (img.processedUrl) URL.revokeObjectURL(img.processedUrl);
      });
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const hasProcessed = images.some(i => i.status === 'done');

  return (
    <div className="flex h-screen bg-zinc-950 text-zinc-100 font-sans">
      <Sidebar 
        onUpload={handleUpload}
        options={options}
        setOptions={setOptions}
        onProcess={handleProcess}
        onReset={handleReset}
        onDownload={handleDownloadZip}
        isProcessing={isProcessing}
        hasImages={images.length > 0}
        hasProcessed={hasProcessed}
      />
      <main className="flex-1 flex flex-col h-full overflow-hidden relative">
        <header className="h-16 border-b border-zinc-800 bg-zinc-950 flex items-center justify-between px-8">
            <h2 className="text-zinc-400 text-sm font-medium">
                Project Dashboard 
                {images.length > 0 && <span className="ml-2 px-2 py-0.5 rounded-full bg-zinc-800 text-zinc-300 text-xs">{images.length} items</span>}
            </h2>
            <div className="flex items-center gap-4 text-sm text-zinc-500">
               <span>Target: <strong className="text-zinc-300">{options.ratio}</strong></span>
               <span className="h-4 w-[1px] bg-zinc-800"></span>
               <span>Mode: <strong className="text-zinc-300">{options.grayscale ? 'B&W' : 'Color'}</strong></span>
            </div>
        </header>
        <ImageGrid images={images} />
        
        {/* Helper Note for "Select Directory" request */}
        <div className="absolute bottom-4 right-8 max-w-sm">
            <div className="bg-zinc-900/90 backdrop-blur border border-zinc-800 p-4 rounded-lg shadow-2xl text-xs text-zinc-500">
                <p><strong>Note:</strong> Due to browser security restrictions, files cannot be saved directly to a specific hard drive folder automatically. </p>
                <p className="mt-1">Use the <strong>Download ZIP</strong> button to save all processed images to your computer at once.</p>
            </div>
        </div>
      </main>
    </div>
  );
}