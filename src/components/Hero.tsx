import { ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';
import { HERO_ATELIER_IMAGE } from '../data/atelierData.ts';
import { ResilientImage } from './ResilientImage.tsx';

interface HeroProps {
  artworkCount: number;
}

const EASE = [0.16, 1, 0.3, 1] as const;

export function Hero({ artworkCount }: HeroProps) {
  return (
    <section id="top" className="bg-[#0B0B0D] text-[#F4F1EA] pt-10 pb-16 lg:pt-14 lg:pb-20">
      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        {/* 2-Column Balanced Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: EASE }}
            className="lg:col-span-5 flex flex-col justify-between py-2"
          >
            <div>
              <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#C59B43] mb-5">
                Savile Grooming Atelier · Est. 1928
              </p>

              <h1 className="font-display text-[clamp(2.65rem,4.4vw,4.35rem)] leading-[1.03] font-semibold tracking-tight text-[#F4F1EA] text-balance mb-6">
                Sculpted by Blade. Archived as Art.
              </h1>

              <p className="text-[15px] leading-[1.7] text-[#B8B2A6] max-w-md mb-8">
                Every straight-razor shave, zero-gap fade, and tailored beard sculpt at RoyalCrown
                is photographed fresh from the chair and curated into our house lookbook.
              </p>

              <div className="flex flex-wrap items-center gap-4">
                <a
                  href="#reserve"
                  className="inline-flex items-center gap-2.5 px-6 py-3 bg-[#C59B43] hover:bg-[#D4AD56] text-[#0B0B0D] text-sm font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F4F1EA]"
                >
                  <span>Reserve a Chair</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </a>

                <a
                  href="#lookbook"
                  className="inline-flex items-center gap-2 px-6 py-3 bg-[#141417] hover:bg-[#1C1C21] border border-[#2D2D34] text-[#F4F1EA] text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C59B43]"
                >
                  <span>Explore Lookbook</span>
                </a>
              </div>
            </div>

            <div className="mt-10 pt-6 border-t border-[#222227] flex items-center justify-between text-xs text-[#9E978B]">
              <span>142 Mercer Row · Suite 02</span>
              <span className="font-mono tabular-nums text-[#D6D0C4]">
                {String(artworkCount).padStart(2, '0')} Archived Plates
              </span>
            </div>
          </motion.div>

          {/* Dominant Visual Frame */}
          <motion.div
            initial={{ opacity: 0, scale: 0.985 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.75, delay: 0.08, ease: EASE }}
            className="lg:col-span-7"
          >
            <div className="relative h-[320px] sm:h-[420px] lg:h-full min-h-[420px] bg-[#141417] border border-[#26262C] overflow-hidden">
              <ResilientImage
                src={HERO_ATELIER_IMAGE}
                alt="RoyalCrown bespoke barbershop interior with dark charcoal walls, walnut cabinetry, and brass barber chairs"
                fallbackTitle="RoyalCrown Flagship Atelier"
                className="w-full h-full object-cover"
              />
              <div
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/80 via-black/35 to-transparent pointer-events-none"
              />
              <div className="absolute bottom-4 left-5 right-5 flex items-center justify-between gap-4 text-xs text-[#E5E0D5]">
                <span>Flagship Grooming Floor · Four Master Chairs</span>
                <span className="font-mono tabular-nums text-[#C59B43]">
                  Tue – Sun · 09:00 – 20:00
                </span>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Full-Width 4-Column Architectural Ledger Strip */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.18, ease: EASE }}
          className="mt-10 grid grid-cols-2 lg:grid-cols-4 bg-[#121215] border border-[#242429] divide-y lg:divide-y-0 lg:divide-x divide-[#242429]"
        >
          <div className="px-6 py-5">
            <div className="font-display text-3xl font-semibold text-[#F4F1EA] tabular-nums">
              420+
            </div>
            <div className="text-xs text-[#9E978B] mt-1">
              Monthly Straight-Razor Shaves
            </div>
          </div>
          <div className="px-6 py-5">
            <div className="font-display text-3xl font-semibold text-[#F4F1EA] tabular-nums">
              04
            </div>
            <div className="text-xs text-[#9E978B] mt-1">
              Resident Master Barbers
            </div>
          </div>
          <div className="px-6 py-5">
            <div className="font-display text-3xl font-semibold text-[#F4F1EA] tabular-nums">
              Curated
            </div>
            <div className="text-xs text-[#9E978B] mt-1">
              Fresh-Cut House Archive
            </div>
          </div>
          <div className="px-6 py-5">
            <div className="font-display text-3xl font-semibold text-[#F4F1EA] tabular-nums">
              90 min
            </div>
            <div className="text-xs text-[#9E978B] mt-1">
              Flagship Cut & Hot-Towel Commission
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
