import React, { useRef } from 'react';
import { Upload, Sliders, RefreshCw, Download, Image as ImageIcon, Zap, Maximize } from 'lucide-react';
import { Button } from './Button';
import { ProcessingOptions, AspectRatioOption } from '../types';

interface SidebarProps {
  onUpload: (files: FileList) => void;
  options: ProcessingOptions;
  setOptions: React.Dispatch<React.SetStateAction<ProcessingOptions>>;
  onProcess: () => void;
  onReset: () => void;
  onDownload: () => void;
  isProcessing: boolean;
  hasImages: boolean;
  hasProcessed: boolean;
}

export const Sidebar: React.FC<SidebarProps> = ({
  onUpload,
  options,
  setOptions,
  onProcess,
  onReset,
  onDownload,
  isProcessing,
  hasImages,
  hasProcessed,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleRatioChange = (ratio: AspectRatioOption) => {
    setOptions(prev => ({ ...prev, ratio }));
  };

  const toggleOption = (key: keyof Pick<ProcessingOptions, 'grayscale' | 'mirror'>) => {
    setOptions(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const triggerUpload = () => fileInputRef.current?.click();

  const ratios: AspectRatioOption[] = ['1:1', '9:16', '16:9', '1200x628', '900x1600'];

  return (
    <div className="w-80 bg-zinc-900 border-r border-zinc-800 flex flex-col h-screen p-6 overflow-y-auto">
      <div className="flex items-center gap-3 mb-8">
        <div className="p-2 bg-blue-600 rounded-lg">
          <ImageIcon className="text-white w-6 h-6" />
        </div>
        <h1 className="text-xl font-bold text-white tracking-tight">ProBatch</h1>
      </div>

      <div className="space-y-8 flex-1">
        {/* Step 1: Upload */}
        <section>
          <h3 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-4">1. Import</h3>
          <input
            ref={fileInputRef}
            type="file"
            // @ts-ignore - webkitdirectory is non-standard but supported in modern browsers
            webkitdirectory=""
            multiple
            className="hidden"
            onChange={(e) => e.target.files && onUpload(e.target.files)}
          />
          <Button 
            onClick={triggerUpload} 
            className="w-full h-12 border-dashed border-2 border-zinc-700 bg-zinc-900/50 hover:bg-zinc-800 hover:border-blue-500 text-zinc-400 hover:text-blue-400"
            variant="ghost"
          >
            <Upload className="w-4 h-4 mr-2" />
            Select Folder
          </Button>
        </section>

        {/* Step 2: Ratios */}
        <section>
          <h3 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-4">2. Dimensions</h3>
          <div className="grid grid-cols-2 gap-2">
            {ratios.map(r => (
              <button
                key={r}
                onClick={() => handleRatioChange(r)}
                className={`px-3 py-2 text-sm rounded-md transition-all border ${
                  options.ratio === r
                    ? 'bg-blue-600/10 border-blue-500 text-blue-400 font-medium'
                    : 'bg-zinc-800 border-zinc-700 text-zinc-400 hover:bg-zinc-700'
                }`}
              >
                {r}
              </button>
            ))}
          </div>
        </section>

        {/* Step 3: Modifiers */}
        <section>
          <h3 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-4">3. Effects</h3>
          <div className="space-y-2">
            <button
              onClick={() => toggleOption('grayscale')}
              className={`w-full flex items-center justify-between p-3 rounded-lg border transition-all ${
                options.grayscale
                  ? 'bg-zinc-800 border-emerald-500/50 text-emerald-400'
                  : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:bg-zinc-800'
              }`}
            >
              <div className="flex items-center gap-2">
                <div className={`w-4 h-4 rounded-full ${options.grayscale ? 'bg-zinc-400' : 'bg-gradient-to-br from-blue-500 to-pink-500'}`}></div>
                <span>Grayscale</span>
              </div>
              {options.grayscale && <div className="w-2 h-2 rounded-full bg-emerald-500" />}
            </button>

            <button
              onClick={() => toggleOption('mirror')}
              className={`w-full flex items-center justify-between p-3 rounded-lg border transition-all ${
                options.mirror
                  ? 'bg-zinc-800 border-emerald-500/50 text-emerald-400'
                  : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:bg-zinc-800'
              }`}
            >
              <div className="flex items-center gap-2">
                <Maximize className="w-4 h-4" />
                <span>Mirror Flip</span>
              </div>
              {options.mirror && <div className="w-2 h-2 rounded-full bg-emerald-500" />}
            </button>
          </div>
        </section>
      </div>

      {/* Footer Actions */}
      <div className="pt-6 border-t border-zinc-800 space-y-3">
        <Button 
          disabled={!hasImages || isProcessing}
          onClick={onProcess}
          className="w-full h-12"
        >
          {isProcessing ? (
             <RefreshCw className="w-4 h-4 animate-spin mr-2" />
          ) : (
            <Zap className="w-4 h-4 mr-2" />
          )}
          {isProcessing ? 'Processing...' : 'Process All'}
        </Button>

        {hasProcessed && (
           <Button 
            variant="secondary"
            onClick={onDownload}
            className="w-full bg-emerald-600/10 hover:bg-emerald-600/20 text-emerald-500 border-emerald-600/20"
          >
            <Download className="w-4 h-4 mr-2" />
            Download ZIP
          </Button>
        )}

        <Button 
          variant="danger" 
          onClick={onReset} 
          className="w-full"
          disabled={isProcessing || !hasImages}
        >
          <RefreshCw className="w-4 h-4 mr-2" />
          Reset Project
        </Button>
      </div>
    </div>
  );
};