import { Heart, Maximize2 } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';
import { MASTER_BARBERS } from '../data/atelierData.ts';
import { CUT_CATEGORIES, type ArtworkItem, type CutCategory } from '../types.ts';
import { ResilientImage } from './ResilientImage.tsx';

interface LookbookSectionProps {
  artworks: ArtworkItem[];
  isLoading: boolean;
  errorMessage: string | null;
  activeCategory: 'All' | CutCategory;
  activeBarber: string;
  onCategoryChange: (cat: 'All' | CutCategory) => void;
  onBarberChange: (barber: string) => void;
  onSelectArtwork: (artwork: ArtworkItem) => void;
  onAppreciate: (id: string) => Promise<void>;
}

const EASE = [0.16, 1, 0.3, 1] as const;

export function LookbookSection({
  artworks,
  isLoading,
  errorMessage,
  activeCategory,
  activeBarber,
  onCategoryChange,
  onBarberChange,
  onSelectArtwork,
  onAppreciate,
}: LookbookSectionProps) {
  const [pendingActionId, setPendingActionId] = useState<string | null>(null);

  const filteredArtworks = artworks.filter((art) => {
    if (activeCategory !== 'All' && art.category !== activeCategory) return false;
    if (activeBarber !== 'All' && art.barber !== activeBarber) return false;
    return true;
  });

  const handleAppreciateClick = async (id: string) => {
    setPendingActionId(id);
    try {
      await onAppreciate(id);
    } finally {
      setPendingActionId(null);
    }
  };

  const categoryTabs: Array<'All' | CutCategory> = ['All', ...CUT_CATEGORIES];

  return (
    <section
      id="lookbook"
      className="bg-[#0B0B0D] text-[#F4F1EA] py-16 lg:py-24 border-t border-[#1E1E24]"
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55, ease: EASE }}
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#222227]"
        >
          <div>
            <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#C59B43] mb-3">
              The Chair Archive
            </p>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-[#F4F1EA] text-balance">
              Razor & Scissor Lookbook
            </h2>
            <p className="text-sm text-[#A9A295] mt-2.5 max-w-xl leading-relaxed">
              Unretouched craftsmanship captured immediately after the hot-towel finish. Filter by
              discipline or master barber to find your signature look.
            </p>
          </div>

          <div className="text-xs font-mono tabular-nums text-[#9E978B]">
            Showing {String(filteredArtworks.length).padStart(2, '0')} of{' '}
            {String(artworks.length).padStart(2, '0')} Plates
          </div>
        </motion.div>

        {/* Interactive Segmented Filters with Shared Layout Indicator */}
        <div className="py-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div
            role="tablist"
            aria-label="Filter lookbook by grooming style"
            className="flex items-center gap-1 flex-wrap bg-[#121215] border border-[#242429] p-1"
          >
            {categoryTabs.map((category) => {
              const isSelected = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => onCategoryChange(category)}
                  className={`relative px-3.5 py-1.5 text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                    isSelected ? 'text-[#0B0B0D] font-semibold' : 'text-[#B8B2A6] hover:text-[#F4F1EA]'
                  }`}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="lookbook-active-tab"
                      transition={{ duration: 0.24, ease: EASE }}
                      className="absolute inset-0 bg-[#C59B43]"
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10">
                    {category === 'All' ? 'All Work' : category}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <label htmlFor="barber-filter" className="text-xs text-[#9E978B] whitespace-nowrap">
              Master Barber
            </label>
            <select
              id="barber-filter"
              value={activeBarber}
              onChange={(e) => onBarberChange(e.target.value)}
              className="bg-[#141417] border border-[#2C2C32] text-[#F4F1EA] text-xs px-3 py-2 focus:outline-none focus:border-[#C59B43] cursor-pointer"
            >
              <option value="All">All Barbers</option>
              {MASTER_BARBERS.map((barber) => (
                <option key={barber.id} value={barber.name}>
                  {barber.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Loading / Error / Empty States */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pt-2">
            {[1, 2, 3].map((slot) => (
              <div key={slot} className="bg-[#141417] border border-[#242429] p-4 animate-pulse">
                <div className="aspect-[3/4] bg-[#1B1B20] mb-4" />
                <div className="h-3 w-1/2 bg-[#232329] mb-2" />
                <div className="h-5 w-3/4 bg-[#232329]" />
              </div>
            ))}
          </div>
        ) : errorMessage ? (
          <div className="bg-[#161414] border border-[#4D2626] p-8 text-center">
            <p className="text-sm text-[#E5B4B4]">{errorMessage}</p>
          </div>
        ) : filteredArtworks.length === 0 ? (
          <div className="bg-[#141417] border border-[#26262C] p-12 text-center">
            <p className="font-display text-2xl text-[#F4F1EA] mb-2">
              No archived cuts match this filter yet.
            </p>
            <p className="text-sm text-[#9E978B] mb-6">
              Reset your filters to explore the full RoyalCrown chair archive.
            </p>
            <button
              type="button"
              onClick={() => {
                onCategoryChange('All');
                onBarberChange('All');
              }}
              className="px-4 py-2 text-xs font-medium bg-[#1C1C21] border border-[#303038] text-[#F4F1EA] cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          /* Editorial Monograph Grid — Solid Opaque Cards with Motion Transitions */
          <motion.div layout className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pt-2">
            <AnimatePresence mode="popLayout">
              {filteredArtworks.map((art, index) => {
                const isLeadPlate =
                  activeCategory === 'All' && activeBarber === 'All' && index === 0 && art.featured;

                return (
                  <motion.article
                    key={art.id}
                    layout
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.97 }}
                    transition={{
                      duration: 0.4,
                      delay: Math.min(index * 0.04, 0.24),
                      ease: EASE,
                    }}
                    whileHover={{ y: -3 }}
                    className={`bg-[#141417] border border-[#26262C] flex flex-col justify-between transition-colors duration-150 hover:border-[#3E3E47] ${
                      isLeadPlate ? 'md:col-span-2 lg:col-span-2' : ''
                    }`}
                  >
                    <div
                      className={
                        isLeadPlate
                          ? 'grid grid-cols-1 lg:grid-cols-12 h-full'
                          : 'flex flex-col h-full'
                      }
                    >
                      {/* Media Plate */}
                      <button
                        type="button"
                        onClick={() => onSelectArtwork(art)}
                        className={`group relative overflow-hidden bg-[#0F0F12] text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-[#C59B43] ${
                          isLeadPlate
                            ? 'lg:col-span-7 aspect-[4/3] lg:aspect-auto lg:min-h-[420px]'
                            : 'aspect-[3/4] w-full'
                        }`}
                        aria-label={`Inspect ${art.title} by ${art.barber}`}
                      >
                        <ResilientImage
                          src={art.imageUrl}
                          alt={`${art.title} — ${art.category} crafted by ${art.barber}`}
                          fallbackTitle={art.title}
                          className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                        />
                        <div
                          aria-hidden="true"
                          className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                        />
                        <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#0B0B0D] border border-[#2E2E35] text-[11px] font-medium text-[#F4F1EA] opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                          <Maximize2 className="w-3 h-3 text-[#C59B43]" aria-hidden="true" />
                          <span>Inspect Plate</span>
                        </span>
                      </button>

                      {/* Solid Monograph Metadata & Actions */}
                      <div
                        className={`p-6 flex flex-col justify-between ${
                          isLeadPlate
                            ? 'lg:col-span-5 lg:border-l border-t lg:border-t-0 border-[#242429]'
                            : 'flex-1 border-t border-[#222227]'
                        }`}
                      >
                        <div>
                          <div className="flex items-center flex-wrap gap-2 text-xs text-[#9E978B] mb-2.5">
                            {art.featured && (
                              <>
                                <span className="text-[#C59B43] font-medium">Signature Plate</span>
                                <span aria-hidden="true">·</span>
                              </>
                            )}
                            <span>{art.category}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono tabular-nums">{art.durationMins} min</span>
                          </div>

                          <h3
                            onClick={() => onSelectArtwork(art)}
                            className={`font-display font-semibold text-[#F4F1EA] tracking-tight cursor-pointer hover:text-[#C59B43] transition-colors ${
                              isLeadPlate
                                ? 'text-2xl lg:text-3xl leading-tight'
                                : 'text-2xl leading-snug'
                            }`}
                          >
                            {art.title}
                          </h3>

                          <p className="text-xs font-medium text-[#D6D0C4] mt-1.5">
                            Crafted by {art.barber}
                          </p>

                          <p className="text-sm text-[#9E978B] leading-relaxed mt-3 line-clamp-3">
                            {art.bladeNotes}
                          </p>
                        </div>

                        <div className="mt-6 pt-4 border-t border-[#222227] flex items-center justify-between gap-3">
                          <button
                            type="button"
                            disabled={pendingActionId === art.id}
                            onClick={() => handleAppreciateClick(art.id)}
                            className="inline-flex items-center gap-2 text-xs font-medium text-[#D6D0C4] hover:text-[#C59B43] transition-colors cursor-pointer disabled:opacity-60"
                            aria-label={`Applaud ${art.title}, current count ${art.appreciations}`}
                          >
                            <Heart className="w-3.5 h-3.5 text-[#C59B43]" aria-hidden="true" />
                            <span>Applaud</span>
                            <span className="font-mono tabular-nums text-[#9E978B]">
                              ({art.appreciations})
                            </span>
                          </button>

                          <button
                            type="button"
                            onClick={() => onSelectArtwork(art)}
                            className="text-xs font-medium text-[#F4F1EA] hover:text-[#C59B43] transition-colors cursor-pointer"
                          >
                            View Details
                          </button>
                        </div>
                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </AnimatePresence>
          </motion.div>
        )}
      </div>
    </section>
  );
}
