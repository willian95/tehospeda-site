import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import Inicio from './inicio/page';
import NotFound from './not-found';
import HotelPage, { generateMetadata } from './s/[slug]/page';

const getSite = vi.hoisted(() => vi.fn());
vi.mock('@/lib/site', () => ({ getSite }));
vi.mock('next/navigation', () => ({ notFound: () => { throw new Error('NOT_FOUND'); } }));
const site = { slug: 'santaana', demo: true, tagline: 'Bienvenido a Coro', description: null, address: null, city: 'Coro', region: null, country: null, phone: null, whatsapp: null, email: null, latitude: null, longitude: null, amenities: ['wifi'], nearby: [], photos: [], hotel: { name: 'Hotel Santa Ana', currency: 'USD', taxRate: '16', checkInTime: '14:00', checkOutTime: '12:00', timezone: 'America/Caracas', businessDate: '2030-06-01' }, rooms: [] };
afterEach(() => { cleanup(); getSite.mockReset(); });

describe('páginas públicas', () => {
  it('explica el dominio principal y muestra el estado de hotel inexistente', () => {
    const { rerender } = render(<Inicio />);
    expect(screen.getByText(/Cada hotel tiene su propia web/)).toBeTruthy();
    rerender(<NotFound />);
    expect(screen.getByRole('heading', { name: 'Sitio no encontrado' })).toBeTruthy();
  });
  it('muestra el hotel publicado y marca el sitio demo', async () => {
    getSite.mockResolvedValue(site);
    const params = Promise.resolve({ slug: 'santaana' });
    render(await HotelPage({ params }));
    expect(screen.getByRole('heading', { name: 'Hotel Santa Ana', level: 1 })).toBeTruthy();
    expect(screen.getByText('Wifi gratis')).toBeTruthy();
    expect(screen.getByText(/Sitio de demostración:/)).toBeTruthy();
    expect(await generateMetadata({ params })).toMatchObject({ title: 'Hotel Santa Ana · Coro', robots: { index: false } });
  });
  it('rechaza un hotel inexistente', async () => {
    getSite.mockResolvedValue(null);
    const params = Promise.resolve({ slug: 'no-existe' });
    await expect(HotelPage({ params })).rejects.toThrow('NOT_FOUND');
    expect(await generateMetadata({ params })).toEqual({ title: 'Sitio no encontrado' });
  });
  it('muestra Islamar sin los rótulos de demostración ni créditos de autor', async () => {
    getSite.mockResolvedValue({ ...site, slug: 'islamar', address: 'Calle Comercio', city: 'Punto Fijo', photos: [{ url: 'https://images.unsplash.com/photo-test', alt: 'Costa de Paraguaná', credit: 'Autor de Unsplash', license: 'Unsplash License' }], hotel: { ...site.hotel, name: 'Islamar Suites Hotel' } });
    render(await HotelPage({ params: Promise.resolve({ slug: 'islamar' }) }));
    expect(screen.queryByText(/Sitio de demostración:/)).toBeNull();
    expect(screen.queryByText(/Foto: Autor de Unsplash/)).toBeNull();
    const link = screen.getByRole('link', { name: 'Ver en Google Maps' });
    expect(link.getAttribute('href')).toContain('google.com/maps');
    expect(decodeURIComponent(link.getAttribute('href')!)).toContain('Calle Comercio');
    const map = screen.getByTitle('Mapa de Islamar Suites Hotel');
    expect(map.getAttribute('src')).toContain('maps.google.com/maps?');
    expect(decodeURIComponent(map.getAttribute('src')!)).toContain('Calle Comercio');
  });
});
