import { describe, expect, it } from 'vitest';
import { vesEquivalent } from './format';

describe('bolivar equivalents', () => {
  it('multiplies decimal prices and rounds half up to cents', () => {
    expect(vesEquivalent('12.34', '42.12345678')).toBe('Bs. 519,80');
    expect(vesEquivalent('0.01', '1.5')).toBe('Bs. 0,02');
    expect(vesEquivalent('1000000.00', '1234.5678')).toBe('Bs. 1.234.567.800,00');
  });
});
