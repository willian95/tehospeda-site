import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { Rooms, Amenity } from './rooms';

const state = vi.hoisted(() => ({ value: { results: null as any, status: 'idle' } }));
vi.mock('./booking', () => ({ useBooking: () => state.value }));
vi.mock('./request-dialog', () => ({ RequestDialog: ({ onClose }: { onClose: () => void }) => <button onClick={onClose}>Cerrar solicitud</button> }));
const room = { id: 'room-1', code: 'EST', name: 'Estándar', capacity: 2, baseRate: '45', beds: '1 cama', description: null, photoUrl: null };
const option = { roomTypeId: 'room-1', code: 'EST', name: 'Estándar', capacity: 2, fits: true, available: true, lastRooms: false, nights: 2, total: '90' };
const search = { arrival: '2030-06-10', departure: '2030-06-12', adults: 2, children: 0 };
afterEach(() => { cleanup(); state.value = { results: null, status: 'idle' }; });

describe('habitaciones', () => {
  it('oculta el IVA a tasa cero tanto en tarifa inicial como en resultados', () => {
    const { rerender } = render(<Rooms rooms={[room]} currency="USD" taxRate="0.00" vesRate={{ rate: '40', source: 'manual', updatedAt: null }} />);
    expect(screen.queryByText(/IVA|impuestos/i)).toBeNull();
    state.value.results = { for: search, options: [option] };
    rerender(<Rooms rooms={[room]} currency="USD" taxRate="0.00" />);
    expect(screen.queryByText(/IVA|impuestos/i)).toBeNull();
    expect(screen.getByText(/90,00/)).toBeTruthy();
  });
  it('muestra tarifa inicial y enlace para elegir fechas', () => {
    render(<><Rooms rooms={[room]} currency="USD" taxRate="16" /><ul><Amenity label="Wifi" /></ul></>);
    expect(screen.getByText('Desde, por noche')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Elegir fechas' }).getAttribute('href')).toBe('#reservar');
    expect(screen.getByText('Wifi')).toBeTruthy();
  });
  it('muestra el total con impuestos y permite abrir y cerrar una solicitud', () => {
    state.value.results = { for: search, options: [option] };
    render(<Rooms rooms={[room]} currency="USD" taxRate="16" />);
    expect(screen.getByText(/104,40/)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Solicitar' }));
    fireEvent.click(screen.getByRole('button', { name: 'Cerrar solicitud' }));
    expect(screen.queryByRole('button', { name: 'Cerrar solicitud' })).toBeNull();
  });
  it('no permite solicitar cuando no hay disponibilidad', () => {
    state.value.results = { for: search, options: [{ ...option, available: false }] };
    render(<Rooms rooms={[room]} currency="USD" taxRate="16" />);
    expect(screen.getByText('Sin disponibilidad en esas fechas')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Solicitar' })).toBeNull();
  });
  it('muestra equivalencias y fuente, o informa si no hay tasa', () => {
    const { rerender } = render(<Rooms rooms={[room]} currency="USD" taxRate="16" showVesPrices vesRate={{ rate: '40', source: 'manual', updatedAt: null }} />);
    expect(screen.getByText(/tasa manual/)).toBeTruthy();
    expect(screen.getByText(/1\.800,00/)).toBeTruthy();
    rerender(<Rooms rooms={[room]} currency="USD" taxRate="16" showVesPrices vesRate={null} />);
    expect(screen.getByText(/no está disponible/)).toBeTruthy();
    expect(screen.queryByText(/1\.800,00/)).toBeNull();
  });
  it('identifica la moneda EUR en la equivalencia', () => {
    render(<Rooms rooms={[room]} currency="EUR" taxRate="0" showVesPrices vesRate={{ rate: '50', source: 'BCV via DolarVZLA', updatedAt: null, effectiveDate: '2026-12-15' }} />);
    expect(screen.getByText(/BCV vía DolarVZLA · 1 EUR = Bs\. 50,00 · Fecha valor/)).toBeTruthy();
  });
});
