import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { RequestDialog } from './request-dialog';

vi.mock('./booking', () => ({ useBooking: () => ({ slug: 'santaana', results: { for: { arrival: '2030-06-10', departure: '2030-06-12', adults: 2, children: 0 } } }) }));
const room = { id: 'room-1', name: 'Estándar', code: 'EST', capacity: 2, baseRate: '45', beds: null, description: null, photoUrl: null };
const option = { roomTypeId: 'room-1', code: 'EST', name: 'Estándar', capacity: 2, fits: true, available: true, lastRooms: false, nights: 2, total: '90' };

beforeEach(() => { HTMLDialogElement.prototype.showModal = function () { this.open = true; }; });
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

describe('solicitud de reserva', () => {
  it('muestra el total sin IVA cuando la tasa es cero', () => {
    render(<RequestDialog room={room} option={option} currency="USD" taxRate="0" onClose={() => {}} />);
    expect(screen.queryByText(/IVA|impuestos/i)).toBeNull();
    expect(screen.getByText('Total')).toBeTruthy();
  });
  it('valida los datos requeridos antes de enviar', async () => {
    const fetch = vi.fn();
    vi.stubGlobal('fetch', fetch);
    render(<RequestDialog room={room} option={option} currency="USD" taxRate="16" onClose={() => {}} />);
    fireEvent.click(screen.getByRole('button', { name: 'Enviar solicitud' }));
    expect(await screen.findByText('Escribe tu nombre.')).toBeTruthy();
    expect(fetch).not.toHaveBeenCalled();
  });
  it('envía fechas y datos del huésped y confirma la solicitud', async () => {
    const fetch = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ id: 'request-1' }) });
    vi.stubGlobal('fetch', fetch);
    render(<RequestDialog room={room} option={option} currency="USD" taxRate="16" onClose={() => {}} />);
    fireEvent.change(screen.getByLabelText('Nombre'), { target: { value: 'Ana' } });
    fireEvent.change(screen.getByLabelText('Apellidos'), { target: { value: 'Prueba' } });
    fireEvent.change(screen.getByLabelText('Correo'), { target: { value: 'ana@example.test' } });
    fireEvent.click(screen.getByRole('button', { name: 'Enviar solicitud' }));
    expect(await screen.findByText('Solicitud enviada')).toBeTruthy();
    const [url, request] = fetch.mock.calls[0];
    expect(url).toBe('/api/public/sites/santaana/requests');
    expect(JSON.parse(request.body)).toMatchObject({ roomTypeId: 'room-1', arrival: '2030-06-10', departure: '2030-06-12', firstName: 'Ana', email: 'ana@example.test' });
  });
  it('muestra un error genérico si el servidor falla', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 500, json: async () => ({ message: 'detalle interno' }) }));
    render(<RequestDialog room={room} option={option} currency="USD" taxRate="16" onClose={() => {}} />);
    fireEvent.change(screen.getByLabelText('Nombre'), { target: { value: 'Ana' } });
    fireEvent.change(screen.getByLabelText('Apellidos'), { target: { value: 'Prueba' } });
    fireEvent.change(screen.getByLabelText('Correo'), { target: { value: 'ana@example.test' } });
    fireEvent.click(screen.getByRole('button', { name: 'Enviar solicitud' }));
    expect((await screen.findByRole('alert')).textContent).toContain('No pudimos enviar la solicitud');
    expect(screen.queryByText('detalle interno')).toBeNull();
  });
});
