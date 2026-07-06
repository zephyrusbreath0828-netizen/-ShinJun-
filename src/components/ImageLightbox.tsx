import React from 'react';
import { motion } from 'motion/react';
import { X, Download, ZoomIn } from 'lucide-react';

interface ImageLightboxProps {
  isOpen: boolean;
  src: string;
  alt: string;
  title?: string;
  onClose: () => void;
}

export const ImageLightbox: React.FC<ImageLightboxProps> = ({
  isOpen,
  src,
  alt,
  title,
  onClose
}) => {
  if (!isOpen) return null;

  const handleDownload = (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      const link = document.createElement('a');
      link.href = src;
      link.download = `${title || 'goshuin_stamp'}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      console.error('Failed to download image:', err);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      id="image_lightbox_overlay"
      className="fixed inset-0 bg-black/90 backdrop-blur-md z-[100] flex flex-col items-center justify-center p-4 cursor-zoom-out select-none"
    >
      {/* Top action bar */}
      <div className="absolute top-4 inset-x-4 flex items-center justify-between text-white z-10">
        <div className="flex flex-col">
          {title && (
            <h3 className="text-sm font-bold tracking-wider text-amber-100 drop-shadow-md">
              {title}
            </h3>
          )}
          <p className="text-[10px] text-slate-400 font-medium tracking-wide">
            御朱印スタンプ 拡大表示
          </p>
        </div>

        <div className="flex items-center gap-2">
          {src.startsWith('data:image') && (
            <button
              onClick={handleDownload}
              title="御朱印スタンプを保存"
              className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-amber-200 hover:text-white transition-all cursor-pointer flex items-center justify-center"
            >
              <Download className="w-4 h-4" />
            </button>
          )}
          <button
            onClick={onClose}
            title="閉じる"
            className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-all cursor-pointer flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Image Container */}
      <motion.div
        initial={{ scale: 0.9, y: 10 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, y: 10 }}
        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
        className="relative max-w-lg w-full max-h-[70vh] flex items-center justify-center p-2"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative bg-[#fcf9f2] p-4 rounded-3xl shadow-2xl border-4 border-amber-900/30 overflow-hidden flex items-center justify-center max-w-xs md:max-w-sm aspect-square w-full">
          {/* Authentic stamp subtle textured background look in zoom */}
          <div className="absolute inset-0 bg-[radial-gradient(#f4ebd0_1px,transparent_1px)] [background-size:16px_16px] opacity-20 pointer-events-none" />
          
          <img
            src={src}
            alt={alt}
            className="max-w-full max-h-full object-contain drop-shadow-xl select-none"
            referrerPolicy="no-referrer"
          />

          {/* Quick watermark / zoom badge */}
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1 bg-amber-900/80 text-amber-100 text-[8px] font-bold px-2 py-0.5 rounded-full backdrop-blur-xs tracking-wider opacity-90">
            <ZoomIn className="w-2.5 h-2.5" />
            拡大鑑賞中
          </div>
        </div>
      </motion.div>

      {/* Guide text */}
      <div className="absolute bottom-6 text-center text-slate-500 text-[10px] tracking-widest uppercase">
        画面のどこかをタップすると戻ります
      </div>
    </motion.div>
  );
};
