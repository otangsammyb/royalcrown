import { Menu, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';

export function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNavClick = () => {
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#0B0B0D] border-b border-[#222227]">
      <div className="max-w-7xl mx-auto px-6 lg:px-10 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#top"
          className="font-display text-2xl font-semibold tracking-tight text-[#F4F1EA] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C59B43]"
        >
          RoyalCrown
        </a>

        {/* Zone 2: 4 concise single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#B8B2A6]"
        >
          <a
            href="#lookbook"
            className="hover:text-[#F4F1EA] transition-colors duration-150 whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#C59B43]"
          >
            Lookbook
          </a>
          <a
            href="#services"
            className="hover:text-[#F4F1EA] transition-colors duration-150 whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#C59B43]"
          >
            Services
          </a>
          <a
            href="#masters"
            className="hover:text-[#F4F1EA] transition-colors duration-150 whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#C59B43]"
          >
            Masters
          </a>
          <a
            href="#reserve"
            className="hover:text-[#F4F1EA] transition-colors duration-150 whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#C59B43]"
          >
            Atelier
          </a>
        </nav>

        {/* Zone 3: 1 Primary Action */}
        <div className="flex items-center gap-3 shrink-0">
          <a
            href="#reserve"
            className="inline-flex items-center justify-center px-4 py-2 bg-[#C59B43] hover:bg-[#D4AD56] text-[#0B0B0D] text-xs font-semibold tracking-wide transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F4F1EA]"
          >
            Reserve Chair
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 border border-[#2A2A30] bg-[#141417] text-[#F4F1EA] cursor-pointer"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="md:hidden bg-[#111114] border-t border-[#222227] px-6 py-4"
          >
            <nav className="flex flex-col gap-3 text-sm font-medium text-[#D6D0C4]">
              <a
                href="#lookbook"
                onClick={handleNavClick}
                className="py-2 border-b border-[#1E1E24] hover:text-[#F4F1EA]"
              >
                Lookbook
              </a>
              <a
                href="#services"
                onClick={handleNavClick}
                className="py-2 border-b border-[#1E1E24] hover:text-[#F4F1EA]"
              >
                Services
              </a>
              <a
                href="#masters"
                onClick={handleNavClick}
                className="py-2 border-b border-[#1E1E24] hover:text-[#F4F1EA]"
              >
                Masters
              </a>
              <a href="#reserve" onClick={handleNavClick} className="py-2 hover:text-[#F4F1EA]">
                Reserve Chair
              </a>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
