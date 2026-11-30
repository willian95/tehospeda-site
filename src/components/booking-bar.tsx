'use client';

import { CalendarDays, ChevronDown, ChevronLeft, ChevronRight, Loader2, Search, Users, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { addDays, shortDate } from '@/lib/format';
import { useBooking } from './booking';

/**
 * Barra de reserva al estilo de las cadenas: celdas separadas por filetes que muestran el valor ya formateado.
 * Las fechas se eligen en un calendario compacto; los huéspedes conservan sus selectores nativos.
 */
export function BookingBar() {
  const { search, setSearch, run, status, error, minDate } = useBooking();
  const [field, setField] = useState<'arrival' | 'departure' | null>(null);
  const [month, setMonth] = useState(search.arrival.slice(0, 7));
  const root = useRef<HTMLFormElement>(null);
  const arrivalButton = useRef<HTMLButtonElement>(null);
  const departureButton = useRef<HTMLButtonElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const nights = Math.round((Date.parse(search.departure) - Date.parse(search.arrival)) / 86_400_000);
  function closeCalendar(restoreFocus = false) {
    if (restoreFocus) (field === 'arrival' ? arrivalButton : departureButton).current?.focus();
    setField(null);
  }
  function openCalendar(next: 'arrival' | 'departure') {
    if (field === next) { closeCalendar(); return; }
    setMonth(search[next].slice(0, 7));
    setField(next);
  }
  useEffect(() => {
    if (!field) return;
    heading.current?.focus();
    const onPointerDown = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setField(null);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { event.preventDefault(); closeCalendar(true); }
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => { document.removeEventListener('pointerdown', onPointerDown); document.removeEventListener('keydown', onKeyDown); };
  }, [field]);
  const monthDate = new Date(`${month}-01T00:00:00Z`);
  const monthLabel = new Intl.DateTimeFormat('es-VE', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(monthDate);
  const offset = (monthDate.getUTCDay() + 6) % 7;
  const days = new Date(Date.UTC(monthDate.getUTCFullYear(), monthDate.getUTCMonth() + 1, 0)).getUTCDate();
  const minimum = field === 'departure' ? addDays(search.arrival, 1) : minDate;
  const shiftMonth = (delta: number) => setMonth(new Date(Date.UTC(monthDate.getUTCFullYear(), monthDate.getUTCMonth() + delta, 1)).toISOString().slice(0, 7));
  return (
    <form
      id="reservar"
      ref={root}
      onSubmit={(e) => {
        e.preventDefault();
        void run();
      }}
      className="relative rounded-xl bg-white shadow-[var(--shadow-bar)]"
      aria-label="Buscar disponibilidad"
    >
      <div className="grid grid-cols-2 overflow-hidden rounded-xl md:grid-cols-[1fr_1fr_1fr_auto]">
        <Cell label="Llegada" icon={<CalendarDays className="size-3.5" aria-hidden />} value={shortDate(search.arrival)} className="border-r border-b border-line md:border-b-0">
          <button ref={arrivalButton} type="button" onClick={() => openCalendar('arrival')} aria-label={`Fecha de llegada: ${shortDate(search.arrival)}`} aria-expanded={field === 'arrival'} aria-controls="booking-calendar" className="absolute inset-0 size-full cursor-pointer opacity-0" />
        </Cell>
        <Cell label={`Salida · ${nights} ${nights === 1 ? 'noche' : 'noches'}`} icon={<CalendarDays className="size-3.5" aria-hidden />} value={shortDate(search.departure)} className="border-b border-line md:border-r md:border-b-0">
          <button ref={departureButton} type="button" onClick={() => openCalendar('departure')} aria-label={`Fecha de salida: ${shortDate(search.departure)}`} aria-expanded={field === 'departure'} aria-controls="booking-calendar" className="absolute inset-0 size-full cursor-pointer opacity-0" />
        </Cell>
        <div className="col-span-2 grid grid-cols-2 border-b border-line md:col-span-1 md:border-b-0">
          <Cell label="Adultos" icon={<Users className="size-3.5" aria-hidden />} value={String(search.adults)} chevron className="border-r border-line">
            <select value={search.adults} onChange={(e) => setSearch({ adults: Number(e.target.value) })} aria-label="Adultos" className="absolute inset-0 size-full cursor-pointer opacity-0">
              {[1, 2, 3, 4, 5, 6].map((n) => <option key={n} value={n}>{n}</option>)}
            </select>
          </Cell>
          <Cell label="Niños" value={String(search.children)} chevron>
            <select value={search.children} onChange={(e) => setSearch({ children: Number(e.target.value) })} aria-label="Niños" className="absolute inset-0 size-full cursor-pointer opacity-0">
              {[0, 1, 2, 3, 4].map((n) => <option key={n} value={n}>{n}</option>)}
            </select>
          </Cell>
        </div>
        <div className="col-span-2 p-3 md:col-span-1 md:p-3">
          <button type="submit" className="btn btn-primary h-full min-h-12 w-full md:min-w-52" disabled={status === 'loading'}>
            {status === 'loading' ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Search className="size-4" aria-hidden />}
            Ver disponibilidad
          </button>
        </div>
      </div>
      {error && <p role="alert" className="border-t border-line px-5 py-3 text-sm text-danger">{error}</p>}
      {field && (
        <section id="booking-calendar" aria-labelledby="booking-calendar-title" className="absolute left-0 top-full z-50 mt-3 w-full max-w-[390px] rounded-xl border border-line bg-white p-5 shadow-[var(--shadow-bar)]">
          <div className="flex items-start justify-between gap-3">
            <div><h2 ref={heading} tabIndex={-1} id="booking-calendar-title" className="text-base font-semibold text-night outline-none">{field === 'arrival' ? 'Selecciona tu llegada' : 'Selecciona tu salida'}</h2><p className="mt-1 text-sm text-muted">Elige una fecha disponible</p></div>
            <button type="button" aria-label="Cerrar calendario" onClick={() => closeCalendar(true)} className="rounded-md p-2 text-muted hover:bg-sand"><X className="size-4" aria-hidden /></button>
          </div>
          <div className="mt-4 flex items-center justify-between">
            <h3 aria-live="polite" className="text-sm font-semibold capitalize text-night">{monthLabel}</h3>
            <div className="flex gap-1"><button type="button" aria-label="Mes anterior" onClick={() => shiftMonth(-1)} disabled={month <= minimum.slice(0, 7)} className="rounded-md border border-line p-2 disabled:opacity-40"><ChevronLeft className="size-4" aria-hidden /></button><button type="button" aria-label="Mes siguiente" onClick={() => shiftMonth(1)} className="rounded-md border border-line p-2"><ChevronRight className="size-4" aria-hidden /></button></div>
          </div>
          <div className="mt-3 grid grid-cols-7 gap-1 text-center">
            {['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((day, index) => <span key={index} aria-hidden="true" className="py-2 text-xs font-semibold text-muted">{day}</span>)}
            {Array.from({ length: offset }, (_, index) => <span key={`empty-${index}`} />)}
            {Array.from({ length: days }, (_, index) => {
              const date = `${month}-${String(index + 1).padStart(2, '0')}`;
              const selected = date === search[field];
              const inRange = date > search.arrival && date < search.departure;
              return <button key={date} type="button" disabled={date < minimum} aria-label={new Intl.DateTimeFormat('es-VE', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${date}T00:00:00Z`))} aria-pressed={selected} onClick={() => { setSearch({ [field]: date }); closeCalendar(true); }} className={`h-10 rounded-md text-sm font-medium disabled:cursor-not-allowed disabled:opacity-35 ${selected ? 'bg-bronze text-white' : inRange ? 'bg-sand text-night hover:bg-sand-2' : 'text-night hover:bg-sand'}`}>{index + 1}</button>;
            })}
          </div>
          <p className="mt-4 border-t border-line pt-3 text-sm text-muted">{nights} {nights === 1 ? 'noche' : 'noches'} · {shortDate(search.arrival)} – {shortDate(search.departure)}</p>
        </section>
      )}
    </form>
  );
}

function Cell({ label, icon, value, chevron, className, children }: { label: string; icon?: React.ReactNode; value: string; chevron?: boolean; className?: string; children: React.ReactNode }) {
  return (
    <div className={`relative px-5 py-3 transition-colors focus-within:z-10 focus-within:bg-sand focus-within:outline-2 focus-within:-outline-offset-2 focus-within:outline-bronze hover:bg-sand ${className ?? ''}`}>
      <span className="field-label flex items-center gap-1.5">{icon}{label}</span>
      <span className="mt-1 flex items-center justify-between gap-2 text-lg font-semibold text-night">
        {value}
        {chevron && <ChevronDown className="size-4 text-muted" aria-hidden />}
      </span>
      {children}
    </div>
  );
}
