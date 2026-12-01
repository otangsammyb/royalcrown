interface FooterProps {
  onOpenAdmin: () => void;
}

export function Footer({ onOpenAdmin }: FooterProps) {
  return (
    <footer className="bg-[#0B0B0D] text-[#9E978B] border-t border-[#222227] py-12">
      <div className="max-w-7xl mx-auto px-6 lg:px-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <span className="font-display text-2xl font-semibold text-[#F4F1EA]">RoyalCrown</span>
          <p className="text-xs text-[#7E786E] mt-1">
            142 Mercer Row · Bespoke Barbering & Straight-Razor Atelier
          </p>
        </div>

        <nav
          aria-label="Footer navigation"
          className="flex flex-wrap items-center gap-6 text-xs font-medium text-[#B8B2A6]"
        >
          <a href="#lookbook" className="hover:text-[#F4F1EA] transition-colors">
            Lookbook
          </a>
          <a href="#services" className="hover:text-[#F4F1EA] transition-colors">
            Services
          </a>
          <a href="#masters" className="hover:text-[#F4F1EA] transition-colors">
            Masters
          </a>
          <a href="#reserve" className="hover:text-[#F4F1EA] transition-colors">
            Reserve
          </a>
          <a
            href="/admin"
            onClick={(e) => {
              e.preventDefault();
              onOpenAdmin();
            }}
            className="text-[#C59B43] hover:text-[#D4AD56] transition-colors"
          >
            Admin Studio
          </a>
        </nav>

        <p className="text-xs text-[#6E695F]">
          © {new Date().getFullYear()} RoyalCrown Grooming House.
        </p>
      </div>
    </footer>
  );
}
