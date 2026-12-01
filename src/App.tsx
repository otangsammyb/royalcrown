import { MotionConfig } from 'motion/react';
import { useCallback, useEffect, useState } from 'react';
import { AdminStudio } from './components/AdminStudio.tsx';
import { ArtworkLightbox } from './components/ArtworkLightbox.tsx';
import { BookingSection } from './components/BookingSection.tsx';
import { Footer } from './components/Footer.tsx';
import { Header } from './components/Header.tsx';
import { Hero } from './components/Hero.tsx';
import { LookbookSection } from './components/LookbookSection.tsx';
import { MastersSection } from './components/MastersSection.tsx';
import { ServicesSection } from './components/ServicesSection.tsx';
import { ATELIER_SERVICES, MASTER_BARBERS } from './data/atelierData.ts';
import type {
  ArtworkItem,
  BookingRecord,
  CreateBookingPayload,
  CutCategory,
  ServiceItem,
} from './types.ts';

function isAdminPath(): boolean {
  return window.location.pathname.startsWith('/admin');
}

export default function App() {
  const [isAdminRoute, setIsAdminRoute] = useState<boolean>(isAdminPath);
  const [artworks, setArtworks] = useState<ArtworkItem[]>([]);
  const [isLoadingArtworks, setIsLoadingArtworks] = useState(true);
  const [artworkError, setArtworkError] = useState<string | null>(null);

  const [activeCategory, setActiveCategory] = useState<'All' | CutCategory>('All');
  const [activeBarber, setActiveBarber] = useState<string>('All');
  const [selectedArtwork, setSelectedArtwork] = useState<ArtworkItem | null>(null);

  const [bookingServiceId, setBookingServiceId] = useState<string>(ATELIER_SERVICES[0].id);
  const [bookingBarberName, setBookingBarberName] = useState<string>(MASTER_BARBERS[0].name);

  useEffect(() => {
    const onPopState = () => setIsAdminRoute(isAdminPath());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigateTo = (path: '/' | '/admin') => {
    if (window.location.pathname !== path) {
      window.history.pushState({}, '', path);
    }
    setIsAdminRoute(path === '/admin');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const fetchArtworks = useCallback(async () => {
    setIsLoadingArtworks(true);
    setArtworkError(null);
    try {
      const response = await fetch('/api/artworks');
      if (!response.ok) throw new Error('Unable to load the RoyalCrown lookbook.');
      const data = (await response.json()) as { artworks: ArtworkItem[] };
      setArtworks(data.artworks);
    } catch (err) {
      setArtworkError(err instanceof Error ? err.message : 'Unable to load lookbook.');
    } finally {
      setIsLoadingArtworks(false);
    }
  }, []);

  useEffect(() => {
    void fetchArtworks();
  }, [fetchArtworks]);

  const handleAppreciate = async (id: string) => {
    const response = await fetch(`/api/artworks/${encodeURIComponent(id)}/appreciate`, {
      method: 'POST',
    });
    if (!response.ok) return;
    const data = (await response.json()) as { artwork: ArtworkItem };
    setArtworks((prev) => prev.map((item) => (item.id === id ? data.artwork : item)));
    setSelectedArtwork((prev) => (prev && prev.id === id ? data.artwork : prev));
  };

  const handleCreateBooking = async (payload: CreateBookingPayload): Promise<BookingRecord> => {
    const svc =
      ATELIER_SERVICES.find((s) => s.id === payload.serviceId) ?? ATELIER_SERVICES[0];
    const response = await fetch('/api/bookings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...payload,
        serviceName: svc.name,
      }),
    });
    const data = (await response.json()) as { booking?: BookingRecord; error?: string };
    if (!response.ok || !data.booking) {
      throw new Error(data.error || 'Unable to confirm booking.');
    }
    return data.booking;
  };

  const scrollToReserve = () => {
    document.getElementById('reserve')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSelectService = (service: ServiceItem) => {
    setBookingServiceId(service.id);
    scrollToReserve();
  };

  const handleFilterByBarber = (barberName: string) => {
    setActiveBarber(barberName);
    setActiveCategory('All');
    document.getElementById('lookbook')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleBookBarber = (barberName: string) => {
    setBookingBarberName(barberName);
    scrollToReserve();
  };

  const handleBookLook = (artwork: ArtworkItem) => {
    const matchingService =
      ATELIER_SERVICES.find((s) => s.category === artwork.category) ?? ATELIER_SERVICES[0];
    setBookingServiceId(matchingService.id);
    setBookingBarberName(artwork.barber);
    setSelectedArtwork(null);
    scrollToReserve();
  };

  return (
    <MotionConfig reducedMotion="user">
      {isAdminRoute ? (
        <AdminStudio
          artworks={artworks}
          onRefreshArtworks={fetchArtworks}
          onExitAdmin={() => navigateTo('/')}
        />
      ) : (
        <div className="min-h-screen bg-[#0B0B0D] text-[#F4F1EA]">
          <Header />

          <main>
            <Hero artworkCount={artworks.length} />

            <LookbookSection
              artworks={artworks}
              isLoading={isLoadingArtworks}
              errorMessage={artworkError}
              activeCategory={activeCategory}
              activeBarber={activeBarber}
              onCategoryChange={setActiveCategory}
              onBarberChange={setActiveBarber}
              onSelectArtwork={setSelectedArtwork}
              onAppreciate={handleAppreciate}
            />

            <ServicesSection onSelectService={handleSelectService} />

            <MastersSection
              onFilterByBarber={handleFilterByBarber}
              onBookBarber={handleBookBarber}
            />

            <BookingSection
              selectedServiceId={bookingServiceId}
              selectedBarberName={bookingBarberName}
              onCreateBooking={handleCreateBooking}
            />
          </main>

          <Footer onOpenAdmin={() => navigateTo('/admin')} />

          <ArtworkLightbox
            artwork={selectedArtwork}
            onClose={() => setSelectedArtwork(null)}
            onAppreciate={handleAppreciate}
            onBookLook={handleBookLook}
          />
        </div>
      )}
    </MotionConfig>
  );
}
