import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { Header } from './header';

afterEach(() => { cleanup(); vi.restoreAllMocks(); });
it('abre y cierra la navegación móvil al seleccionar una sección', () => {
  render(<Header name="Hotel Santa Ana" demo />);
  expect(screen.getByRole('link', { name: 'Hotel Santa Ana' }).closest('header')?.className).toContain('top-9');
  fireEvent.click(screen.getByRole('button', { name: 'Abrir menú' }));
  const button = screen.getByRole('button', { name: 'Cerrar menú' });
  expect(button.getAttribute('aria-expanded')).toBe('true');
  const navs = screen.getAllByRole('navigation', { name: 'Secciones' });
  fireEvent.click(within(navs[navs.length - 1]).getByRole('link', { name: 'Habitaciones' }));
  expect(screen.getByRole('button', { name: 'Abrir menú' }).getAttribute('aria-expanded')).toBe('false');
});
