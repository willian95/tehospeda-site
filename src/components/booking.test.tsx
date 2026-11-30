import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { BookingProvider, useBooking } from './booking';
import { BookingBar } from './booking-bar';

function Result() {
  const { results } = useBooking();
  return <div>{results?.options.map((room) => <span key={room.roomTypeId}>{room.name}</span>)}</div>;
}

afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

describe('búsqueda de habitaciones', () => {
  it('ajusta la salida al cambiar la llegada y consulta disponibilidad', async () => {
    const fetch = vi.fn().mockResolvedValue({ ok: true, json: async () => [{ roomTypeId: '1', name: 'Estándar' }] });
    vi.stubGlobal('fetch', fetch);
    render(<BookingProvider slug="santaana" minDate="2030-06-01"><BookingBar /><Result /></BookingProvider>);
    fireEvent.click(screen.getByRole('button', { name: /Fecha de llegada/ }));
    fireEvent.click(screen.getByRole('button', { name: /15 de junio de 2030/ }));
    expect(screen.getByRole('button', { name: /Fecha de salida/ }).getAttribute('aria-label')).toContain('16 jun');
    fireEvent.click(screen.getByRole('button', { name: /ver disponibilidad/i }));
    await screen.findByText('Estándar');
    expect(fetch).toHaveBeenCalledWith('/api/public/sites/santaana/availability?arrival=2030-06-15&departure=2030-06-16&adults=2&children=0');
  });

  it('muestra un mensaje comprensible cuando se supera el límite de búsquedas', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 429, json: async () => ({}) }));
    render(<BookingProvider slug="santaana" minDate="2030-06-01"><BookingBar /></BookingProvider>);
    fireEvent.click(screen.getByRole('button', { name: /ver disponibilidad/i }));
    await waitFor(() => expect(screen.getByRole('alert').textContent).toContain('Demasiadas búsquedas'));
  });

  it('abre ambos calendarios y cierra con Escape devolviendo el foco', () => {
    render(<BookingProvider slug="santaana" minDate="2030-06-01"><BookingBar /></BookingProvider>);
    fireEvent.click(screen.getByRole('button', { name: /Fecha de llegada/ }));
    expect(screen.getByRole('heading', { name: 'Selecciona tu llegada' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /Fecha de salida/ }));
    expect(screen.getByRole('heading', { name: 'Selecciona tu salida' })).toBeTruthy();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('heading', { name: 'Selecciona tu salida' })).toBeNull();
    expect(document.activeElement).toBe(screen.getByRole('button', { name: /Fecha de salida/ }));
  });

  it('impide seleccionar una salida anterior a la llegada y permite cambiar de mes', () => {
    render(<BookingProvider slug="santaana" minDate="2030-06-01"><BookingBar /></BookingProvider>);
    fireEvent.click(screen.getByRole('button', { name: /Fecha de salida/ }));
    expect((screen.getByRole('button', { name: /, 8 de junio de 2030$/ }) as HTMLButtonElement).disabled).toBe(true);
    fireEvent.click(screen.getByRole('button', { name: 'Mes siguiente' }));
    expect(screen.getByText(/julio de 2030/i)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /, 2 de julio de 2030$/ }));
    expect(screen.getByRole('button', { name: /Fecha de salida/ }).getAttribute('aria-label')).toContain('2 jul');
  });
});
