import { Check, Clock, MapPin } from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { ATELIER_SERVICES, MASTER_BARBERS, TIME_SLOTS } from '../data/atelierData.ts';
import type { BookingRecord, CreateBookingPayload } from '../types.ts';

interface BookingSectionProps {
  selectedServiceId: string;
  selectedBarberName: string;
  onCreateBooking: (payload: CreateBookingPayload) => Promise<BookingRecord>;
}

const EASE = [0.16, 1, 0.3, 1] as const;

function getDefaultDateString(): string {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  return tomorrow.toISOString().split('T')[0];
}

export function BookingSection({
  selectedServiceId,
  selectedBarberName,
  onCreateBooking,
}: BookingSectionProps) {
  const [clientName, setClientName] = useState('');
  const [clientContact, setClientContact] = useState('');
  const [serviceId, setServiceId] = useState(selectedServiceId || ATELIER_SERVICES[0].id);
  const [barberName, setBarberName] = useState(selectedBarberName || MASTER_BARBERS[0].name);
  const [date, setDate] = useState(getDefaultDateString);
  const [timeSlot, setTimeSlot] = useState(TIME_SLOTS[1]);
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmedBooking, setConfirmedBooking] = useState<BookingRecord | null>(null);

  useEffect(() => {
    if (selectedServiceId) setServiceId(selectedServiceId);
  }, [selectedServiceId]);

  useEffect(() => {
    if (selectedBarberName) setBarberName(selectedBarberName);
  }, [selectedBarberName]);

  const activeService =
    ATELIER_SERVICES.find((s) => s.id === serviceId) ?? ATELIER_SERVICES[0];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (clientName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (clientContact.trim().length < 5) {
      setError('Please provide an email address or phone number for confirmation.');
      return;
    }

    setIsSubmitting(true);
    try {
      const created = await onCreateBooking({
        clientName: clientName.trim(),
        clientContact: clientContact.trim(),
        serviceId: activeService.id,
        barberName,
        date,
        timeSlot,
        notes: notes.trim(),
      });
      setConfirmedBooking(created);
      setClientName('');
      setClientContact('');
      setNotes('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to confirm reservation.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section
      id="reserve"
      className="bg-[#F6F4EF] text-[#121215] py-16 lg:py-24 border-t border-[#E4DFD5]"
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55, ease: EASE }}
          className="mb-10"
        >
          <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#8A6820] mb-3">
            Chair Reservations
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#121215] text-balance">
            Reserve Your Session at RoyalCrown
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left: Solid Reservation Form (No Prices) */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.5, ease: EASE }}
            className="lg:col-span-7 bg-[#FFFFFF] border border-[#DDD7CB] p-6 sm:p-8"
          >
            {confirmedBooking ? (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, ease: EASE }}
                className="py-6"
              >
                <div className="w-11 h-11 bg-[#121215] text-[#C59B43] flex items-center justify-center mb-5">
                  <Check className="w-5 h-5" aria-hidden="true" />
                </div>
                <p className="text-xs font-mono tracking-widest uppercase text-[#8A6820] mb-1">
                  Confirmation {confirmedBooking.confirmationCode}
                </p>
                <h3 className="font-display text-3xl font-semibold text-[#121215]">
                  Your Chair Is Reserved
                </h3>
                <p className="text-sm text-[#545049] mt-2 leading-relaxed">
                  We look forward to welcoming{' '}
                  <strong className="text-[#121215]">{confirmedBooking.clientName}</strong> for{' '}
                  <strong className="text-[#121215]">{confirmedBooking.serviceName}</strong> with{' '}
                  <strong className="text-[#121215]">{confirmedBooking.barberName}</strong>.
                </p>

                <div className="mt-6 grid grid-cols-2 gap-4 bg-[#F6F4EF] border border-[#E2DDD2] p-4">
                  <div>
                    <div className="text-[11px] text-[#756F65]">Date</div>
                    <div className="font-mono text-sm font-medium text-[#121215] tabular-nums mt-0.5">
                      {confirmedBooking.date}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-[#756F65]">Arrival Time</div>
                    <div className="font-mono text-sm font-medium text-[#121215] tabular-nums mt-0.5">
                      {confirmedBooking.timeSlot}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setConfirmedBooking(null)}
                  className="mt-6 px-5 py-2.5 bg-[#121215] text-[#F4F1EA] text-xs font-semibold cursor-pointer hover:bg-[#242429] transition-colors"
                >
                  Book Another Session
                </button>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="res-name"
                      className="block text-xs font-semibold text-[#2A2825] mb-1.5"
                    >
                      Client Name
                    </label>
                    <input
                      id="res-name"
                      type="text"
                      required
                      value={clientName}
                      onChange={(e) => setClientName(e.target.value)}
                      placeholder="Alexander Reid"
                      className="w-full bg-[#FAF9F6] border border-[#D4CEC2] px-3.5 py-2.5 text-sm text-[#121215] placeholder:text-[#8E887E] focus:outline-none focus:border-[#8A6820]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="res-contact"
                      className="block text-xs font-semibold text-[#2A2825] mb-1.5"
                    >
                      Email or Mobile
                    </label>
                    <input
                      id="res-contact"
                      type="text"
                      required
                      value={clientContact}
                      onChange={(e) => setClientContact(e.target.value)}
                      placeholder="alex@example.com or +1 555 210 9000"
                      className="w-full bg-[#FAF9F6] border border-[#D4CEC2] px-3.5 py-2.5 text-sm text-[#121215] placeholder:text-[#8E887E] focus:outline-none focus:border-[#8A6820]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="res-service"
                      className="block text-xs font-semibold text-[#2A2825] mb-1.5"
                    >
                      Commissioned Service
                    </label>
                    <select
                      id="res-service"
                      value={serviceId}
                      onChange={(e) => setServiceId(e.target.value)}
                      className="w-full bg-[#FAF9F6] border border-[#D4CEC2] px-3 py-2.5 text-sm text-[#121215] focus:outline-none focus:border-[#8A6820]"
                    >
                      {ATELIER_SERVICES.map((svc) => (
                        <option key={svc.id} value={svc.id}>
                          {svc.name} ({svc.durationMins}m)
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="res-barber"
                      className="block text-xs font-semibold text-[#2A2825] mb-1.5"
                    >
                      Master Barber
                    </label>
                    <select
                      id="res-barber"
                      value={barberName}
                      onChange={(e) => setBarberName(e.target.value)}
                      className="w-full bg-[#FAF9F6] border border-[#D4CEC2] px-3 py-2.5 text-sm text-[#121215] focus:outline-none focus:border-[#8A6820]"
                    >
                      {MASTER_BARBERS.map((b) => (
                        <option key={b.id} value={b.name}>
                          {b.name} ({b.chairNumber})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                  <div className="sm:col-span-5">
                    <label
                      htmlFor="res-date"
                      className="block text-xs font-semibold text-[#2A2825] mb-1.5"
                    >
                      Preferred Date
                    </label>
                    <input
                      id="res-date"
                      type="date"
                      required
                      value={date}
                      min={new Date().toISOString().split('T')[0]}
                      onChange={(e) => setDate(e.target.value)}
                      className="w-full bg-[#FAF9F6] border border-[#D4CEC2] px-3 py-2.5 text-sm font-mono tabular-nums text-[#121215] focus:outline-none focus:border-[#8A6820]"
                    />
                  </div>

                  <div className="sm:col-span-7">
                    <span className="block text-xs font-semibold text-[#2A2825] mb-1.5">
                      Available Times
                    </span>
                    <div className="grid grid-cols-4 gap-1.5">
                      {TIME_SLOTS.map((slot) => (
                        <button
                          key={slot}
                          type="button"
                          onClick={() => setTimeSlot(slot)}
                          className={`py-2 text-xs font-mono tabular-nums border cursor-pointer transition-colors ${
                            timeSlot === slot
                              ? 'bg-[#121215] text-[#F4F1EA] border-[#121215] font-semibold'
                              : 'bg-[#FAF9F6] text-[#3E3B36] border-[#D4CEC2] hover:border-[#8A6820]'
                          }`}
                        >
                          {slot}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="res-notes"
                    className="block text-xs font-semibold text-[#2A2825] mb-1.5"
                  >
                    Reference Look or Styling Notes (Optional)
                  </label>
                  <textarea
                    id="res-notes"
                    rows={2}
                    maxLength={280}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Mention preferred guard height, beard length, or a plate from our Lookbook..."
                    className="w-full bg-[#FAF9F6] border border-[#D4CEC2] px-3.5 py-2 text-sm text-[#121215] placeholder:text-[#8E887E] focus:outline-none focus:border-[#8A6820] resize-none"
                  />
                </div>

                {error && (
                  <div className="bg-[#FDF2F2] border border-[#D9A7A7] px-3.5 py-2.5 text-xs text-[#7D2626]">
                    {error}
                  </div>
                )}

                <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-[#E6E1D7]">
                  <div className="text-xs text-[#545049]">
                    Selected:{' '}
                    <span className="font-semibold text-[#121215]">{activeService.name}</span> ·{' '}
                    <span className="font-mono tabular-nums">
                      {activeService.durationMins} min
                    </span>
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-6 py-3 bg-[#121215] hover:bg-[#232329] text-[#F4F1EA] text-xs font-semibold tracking-wide transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap shrink-0"
                  >
                    {isSubmitting ? 'Confirming...' : 'Confirm Chair Reservation'}
                  </button>
                </div>
              </form>
            )}
          </motion.div>

          {/* Right: Solid Atelier Desk & Hours */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.5, delay: 0.08, ease: EASE }}
            className="lg:col-span-5 bg-[#141417] border border-[#26262C] text-[#F4F1EA] p-6 sm:p-8 flex flex-col justify-between"
          >
            <div className="space-y-6">
              <div>
                <p className="text-[11px] font-medium tracking-[0.16em] uppercase text-[#C59B43] mb-2">
                  Atelier Desk
                </p>
                <h3 className="font-display text-3xl font-semibold text-[#F4F1EA]">
                  RoyalCrown Flagship
                </h3>
                <div className="flex items-start gap-2.5 text-sm text-[#B8B2A6] mt-3">
                  <MapPin
                    className="w-4 h-4 text-[#C59B43] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span>142 Mercer Row, Suite 02 · Private Courtyard Entrance</span>
                </div>
              </div>

              <div className="pt-6 border-t border-[#242429]">
                <div className="flex items-center gap-2 text-xs font-medium tracking-[0.14em] uppercase text-[#C59B43] mb-3">
                  <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Chair Hours</span>
                </div>
                <dl className="space-y-2.5 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-[#9E978B]">Tuesday – Friday</dt>
                    <dd className="font-mono tabular-nums text-[#F4F1EA]">09:00 – 20:00</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-[#9E978B]">Saturday</dt>
                    <dd className="font-mono tabular-nums text-[#F4F1EA]">09:00 – 19:00</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-[#9E978B]">Sunday</dt>
                    <dd className="font-mono tabular-nums text-[#F4F1EA]">10:00 – 17:00</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-[#9E978B]">Monday</dt>
                    <dd className="text-[#7E786E]">Closed for Blade Honing</dd>
                  </div>
                </dl>
              </div>

              <div className="pt-6 border-t border-[#242429] text-xs text-[#9E978B] leading-relaxed">
                Complimentary single-origin espresso or neat bourbon is served upon arrival. Please
                allow 10 minutes prior to your appointment for hot-towel preparation.
              </div>
            </div>

            <div className="mt-8 pt-5 border-t border-[#242429] flex items-center justify-between text-xs text-[#9E978B]">
              <span>Direct Concierge</span>
              <span className="font-mono text-[#D6D0C4] tabular-nums">+1 (212) 555-0194</span>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
