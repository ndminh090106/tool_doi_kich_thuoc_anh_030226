import React from 'react';
import { ProcessedImage } from '../types';
import { AlertCircle, CheckCircle, Clock } from 'lucide-react';

interface ImageGridProps {
  images: ProcessedImage[];
}

export const ImageGrid: React.FC<ImageGridProps> = ({ images }) => {
  if (images.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-zinc-500 h-full">
        <div className="w-24 h-24 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-center mb-4">
          <AlertCircle className="w-10 h-10 opacity-20" />
        </div>
        <p className="text-lg font-medium">No images loaded</p>
        <p className="text-sm opacity-60">Upload a folder to start processing</p>
      </div>
    );
  }

  return (
    <div className="flex-1 p-8 overflow-y-auto bg-zinc-950">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {images.map((img) => (
          <div key={img.id} className="bg-zinc-900 rounded-xl border border-zinc-800 overflow-hidden flex flex-col group hover:border-zinc-700 transition-colors">
            
            {/* Header Status */}
            <div className="px-4 py-3 flex items-center justify-between border-b border-zinc-800/50 bg-zinc-900/50">
              <span className="text-xs font-mono text-zinc-400 truncate max-w-[120px]" title={img.name}>
                {img.name}
              </span>
              <div>
                 {img.status === 'done' && <CheckCircle className="w-4 h-4 text-emerald-500" />}
                 {img.status === 'processing' && <Clock className="w-4 h-4 text-blue-500 animate-pulse" />}
                 {img.status === 'pending' && <div className="w-2 h-2 rounded-full bg-zinc-700" />}
                 {img.status === 'error' && <AlertCircle className="w-4 h-4 text-red-500" />}
              </div>
            </div>

            {/* Content Area */}
            <div className="relative aspect-square bg-zinc-950/50 w-full overflow-hidden">
               {/* If processed, show split view or just result? Let's show result if done, else original */}
               {img.status === 'done' && img.processedUrl ? (
                  <img 
                    src={img.processedUrl} 
                    alt="Processed" 
                    className="w-full h-full object-contain"
                  />
               ) : (
                  <img 
                    src={img.previewUrl} 
                    alt="Original" 
                    className={`w-full h-full object-contain transition-opacity ${img.status === 'processing' ? 'opacity-50' : 'opacity-100'}`} 
                  />
               )}
               
               {/* Label Overlay */}
               <div className="absolute bottom-2 left-2 px-2 py-1 bg-black/60 backdrop-blur-md rounded text-[10px] text-white font-medium">
                  {img.status === 'done' ? 'PROCESSED' : 'ORIGINAL'}
               </div>
            </div>

            {/* Specs Footer */}
            {img.status === 'done' && (
               <div className="px-4 py-2 bg-emerald-900/10 border-t border-emerald-900/20 text-emerald-400 text-xs flex justify-center">
                 Ready for download
               </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};