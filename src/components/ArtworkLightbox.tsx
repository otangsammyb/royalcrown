import { Calendar, Heart, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect } from 'react';
import type { ArtworkItem } from '../types.ts';
import { ResilientImage } from './ResilientImage.tsx';

interface ArtworkLightboxProps {
  artwork: ArtworkItem | null;
  onClose: () => void;
  onAppreciate: (id: string) => Promise<void>;
  onBookLook: (artwork: ArtworkItem) => void;
}

const EASE = [0.16, 1, 0.3, 1] as const;

export function ArtworkLightbox({
  artwork,
  onClose,
  onAppreciate,
  onBookLook,
}: ArtworkLightboxProps) {
  useEffect(() => {
    if (!artwork) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [artwork, onClose]);

  const formattedDate = artwork
    ? new Date(artwork.createdAt).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : '';

  return (
    <AnimatePresence>
      {artwork && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: EASE }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 lg:p-8"
          role="dialog"
          aria-modal="true"
          aria-labelledby="lightbox-title"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: 0.28, ease: EASE }}
            className="w-full max-w-5xl bg-[#141417] border border-[#2C2C32] text-[#F4F1EA] grid grid-cols-1 lg:grid-cols-12 overflow-hidden max-h-[90vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="lg:col-span-7 bg-[#09090B] flex items-center justify-center max-h-[55vh] lg:max-h-[85vh] overflow-hidden">
              <ResilientImage
                src={artwork.imageUrl}
                alt={artwork.title}
                fallbackTitle={artwork.title}
                className="w-full h-full object-contain"
              />
            </div>

            <div className="lg:col-span-5 p-6 lg:p-8 flex flex-col justify-between border-t lg:border-t-0 lg:border-l border-[#242429] overflow-y-auto">
              <div>
                <div className="flex items-start justify-between gap-4 mb-6">
                  <div className="text-xs text-[#9E978B] flex items-center gap-2 flex-wrap">
                    <span className="text-[#C59B43] font-medium">{artwork.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{formattedDate}</span>
                  </div>
                  <button
                    type="button"
                    onClick={onClose}
                    className="w-9 h-9 flex items-center justify-center border border-[#2C2C32] bg-[#1A1A1F] text-[#D6D0C4] hover:text-[#F4F1EA] shrink-0 cursor-pointer"
                    aria-label="Close lightbox"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <h2
                  id="lightbox-title"
                  className="font-display text-3xl font-semibold text-[#F4F1EA] leading-tight"
                >
                  {artwork.title}
                </h2>

                <p className="text-sm text-[#D6D0C4] mt-2">
                  Executed by <span className="font-semibold text-[#F4F1EA]">{artwork.barber}</span>
                </p>

                <div className="mt-6 pt-6 border-t border-[#242429]">
                  <h3 className="text-xs font-medium tracking-[0.12em] uppercase text-[#9E978B] mb-2">
                    Blade & Technique Notes
                  </h3>
                  <p className="text-sm text-[#D6D0C4] leading-relaxed">{artwork.bladeNotes}</p>
                </div>

                <div className="mt-6 grid grid-cols-2 gap-4 bg-[#101013] border border-[#222227] p-4">
                  <div>
                    <div className="text-[11px] text-[#9E978B]">Chair Duration</div>
                    <div className="font-mono text-base font-medium text-[#F4F1EA] tabular-nums mt-0.5">
                      {artwork.durationMins} min
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-[#9E978B]">Client Applause</div>
                    <div className="font-mono text-base font-medium text-[#C59B43] tabular-nums mt-0.5">
                      {artwork.appreciations}
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-8 pt-6 border-t border-[#242429] flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  onClick={() => void onAppreciate(artwork.id)}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#1B1B20] hover:bg-[#232329] border border-[#2F2F36] text-xs font-medium text-[#F4F1EA] cursor-pointer"
                >
                  <Heart className="w-3.5 h-3.5 text-[#C59B43]" aria-hidden="true" />
                  <span>Applaud Craft</span>
                </button>

                <button
                  type="button"
                  onClick={() => onBookLook(artwork)}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#C59B43] hover:bg-[#D4AD56] text-[#0B0B0D] text-xs font-semibold cursor-pointer"
                >
                  <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Book This Look</span>
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
