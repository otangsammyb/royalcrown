import { ArrowUpRight } from 'lucide-react';
import { motion } from 'motion/react';
import { ATELIER_SERVICES } from '../data/atelierData.ts';
import type { ServiceItem } from '../types.ts';

interface ServicesSectionProps {
  onSelectService: (service: ServiceItem) => void;
}

const EASE = [0.16, 1, 0.3, 1] as const;

export function ServicesSection({ onSelectService }: ServicesSectionProps) {
  return (
    <section
      id="services"
      className="bg-[#F6F4EF] text-[#121215] py-16 lg:py-24 border-t border-[#E4DFD5]"
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55, ease: EASE }}
            className="lg:col-span-4"
          >
            <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#8A6820] mb-3">
              Menu of Craft
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#121215] text-balance">
              Tailored Grooming & Shave Ledger
            </h2>
            <p className="text-sm text-[#545049] leading-relaxed mt-4">
              Every commission opens with a structured consultation around cranial contour, hair
              density, and growth direction, and closes with a cold-towel seal.
            </p>

            <div className="mt-8 bg-[#FFFFFF] border border-[#DFDAD0] p-6">
              <div className="text-xs font-medium tracking-[0.12em] uppercase text-[#8A6820] mb-2">
                House Standard
              </div>
              <p className="text-sm text-[#34322E] leading-relaxed">
                Japanese Feather single-edge blades are unsealed fresh before every shave. All
                botanical oils and clay finishes are blended in small batches.
              </p>
            </div>
          </motion.div>

          <div className="lg:col-span-8">
            <div className="border-t border-[#D6D0C4]">
              {ATELIER_SERVICES.map((service, idx) => (
                <motion.div
                  key={service.id}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.45, delay: idx * 0.06, ease: EASE }}
                  className="py-6 border-b border-[#D6D0C4] grid grid-cols-1 sm:grid-cols-12 gap-4 items-start"
                >
                  <div className="sm:col-span-1 font-mono text-xs text-[#8A6820] pt-1 tabular-nums">
                    {service.index}
                  </div>

                  <div className="sm:col-span-8">
                    <h3 className="font-display text-2xl font-semibold text-[#121215] leading-snug">
                      {service.name}
                    </h3>
                    <p className="text-sm text-[#545049] leading-relaxed mt-1.5">
                      {service.description}
                    </p>
                    <p className="text-xs text-[#756F65] mt-2.5">{service.ritualIncludes}</p>
                  </div>

                  <div className="sm:col-span-3 flex sm:flex-col items-center sm:items-end justify-between gap-2 pt-0.5">
                    <div className="font-mono text-xs font-medium text-[#545049] tabular-nums">
                      {service.durationMins} min session
                    </div>

                    <button
                      type="button"
                      onClick={() => onSelectService(service)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#121215] hover:text-[#8A6820] border-b border-[#121215] hover:border-[#8A6820] pb-0.5 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <span>Select Chair</span>
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
