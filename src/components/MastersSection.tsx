import { Scissors } from 'lucide-react';
import { motion } from 'motion/react';
import { MASTER_BARBERS } from '../data/atelierData.ts';
import type { MasterBarber } from '../types.ts';
import { ResilientImage } from './ResilientImage.tsx';

interface MastersSectionProps {
  onFilterByBarber: (barberName: string) => void;
  onBookBarber: (barberName: string) => void;
}

const EASE = [0.16, 1, 0.3, 1] as const;

function BarberPlateVisual({ barber }: { barber: MasterBarber }) {
  if (barber.portraitUrl) {
    return (
      <ResilientImage
        src={barber.portraitUrl}
        alt={`${barber.name} — ${barber.role}`}
        fallbackTitle={barber.name}
        className="w-full h-full object-cover"
      />
    );
  }

  return (
    <div className="w-full h-full bg-[#101013] flex flex-col justify-between p-6 select-none">
      <div className="flex items-center justify-between text-xs font-mono text-[#9E978B]">
        <span>{barber.chairNumber}</span>
        <Scissors className="w-4 h-4 text-[#C59B43]" aria-hidden="true" />
      </div>

      <div className="my-auto flex flex-col items-center justify-center py-6">
        <div className="w-24 h-24 border border-[#2C2C34] bg-[#141418] flex items-center justify-center">
          <span className="font-display text-4xl font-semibold tracking-wider text-[#F4F1EA]">
            {barber.initials}
          </span>
        </div>
      </div>

      <div className="pt-3 border-t border-[#222227] flex items-center justify-between text-[11px] text-[#9E978B]">
        <span>RoyalCrown Guild</span>
        <span className="font-mono tabular-nums text-[#C59B43]">
          {barber.tenureYears} yrs craft
        </span>
      </div>
    </div>
  );
}

export function MastersSection({ onFilterByBarber, onBookBarber }: MastersSectionProps) {
  return (
    <section
      id="masters"
      className="bg-[#0B0B0D] text-[#F4F1EA] py-16 lg:py-24 border-t border-[#1E1E24]"
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55, ease: EASE }}
          className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#222227]"
        >
          <div>
            <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#C59B43] mb-3">
              The Resident Guild
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#F4F1EA] text-balance">
              Master Barbers at the Chair
            </h2>
          </div>
          <p className="text-sm text-[#A9A295] max-w-md leading-relaxed">
            Four chairs, four distinct disciplines. Select any resident master to inspect their
            archived cuts or reserve their chair directly.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pt-10">
          {MASTER_BARBERS.map((barber, idx) => (
            <motion.article
              key={barber.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.48, delay: idx * 0.06, ease: EASE }}
              whileHover={{ y: -3 }}
              className="bg-[#141417] border border-[#26262C] flex flex-col justify-between transition-colors duration-150 hover:border-[#3E3E47]"
            >
              <div>
                <div className="aspect-square border-b border-[#222227] overflow-hidden bg-[#101013]">
                  <BarberPlateVisual barber={barber} />
                </div>

                <div className="p-5">
                  <div className="flex items-center gap-2 text-xs text-[#9E978B] mb-1.5">
                    <span className="text-[#C59B43] font-mono tabular-nums">
                      {barber.chairNumber}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{barber.tenureYears} yrs</span>
                  </div>

                  <h3 className="font-display text-2xl font-semibold text-[#F4F1EA]">
                    {barber.name}
                  </h3>
                  <p className="text-xs font-medium text-[#D6D0C4] mt-0.5">{barber.role}</p>

                  <p className="text-xs text-[#9E978B] mt-3 leading-relaxed">{barber.bio}</p>
                </div>
              </div>

              <div className="px-5 py-4 border-t border-[#222227] flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => onFilterByBarber(barber.name)}
                  className="text-xs font-medium text-[#D6D0C4] hover:text-[#C59B43] transition-colors cursor-pointer"
                >
                  View Cuts
                </button>
                <button
                  type="button"
                  onClick={() => onBookBarber(barber.name)}
                  className="px-3.5 py-1.5 bg-[#1B1B20] hover:bg-[#C59B43] hover:text-[#0B0B0D] border border-[#2E2E36] hover:border-[#C59B43] text-xs font-semibold text-[#F4F1EA] transition-colors cursor-pointer"
                >
                  Book Chair
                </button>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
