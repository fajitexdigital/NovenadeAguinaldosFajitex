/**
 * Datos de PRESENTACIÓN de cada regalo (separados del contenido).
 * color: 'rojo' (#960C1D) | 'morado' (#441533)
 * ribbon: 'marfil' | 'rojo' | 'morado'
 * shape: proporción de la caja · scale: tamaño relativo en desktop
 */
export const BOX_STYLE = {
  16: { color: 'rojo', ribbon: 'marfil', shape: 'square', scale: 1.0, lift: 0 },
  17: { color: 'morado', ribbon: 'marfil', shape: 'tall', scale: 0.92, lift: 18 },
  18: { color: 'rojo', ribbon: 'morado', shape: 'wide', scale: 1.04, lift: 4 },
  19: { color: 'morado', ribbon: 'rojo', shape: 'wide', scale: 0.96, lift: 10 },
  20: { color: 'rojo', ribbon: 'marfil', shape: 'tall', scale: 1.08, lift: -6 },
  21: { color: 'morado', ribbon: 'marfil', shape: 'square', scale: 0.9, lift: 14 },
  22: { color: 'rojo', ribbon: 'marfil', shape: 'tall', scale: 0.94, lift: 8 },
  23: { color: 'morado', ribbon: 'marfil', shape: 'square', scale: 1.0, lift: -4 },
  24: { color: 'rojo', ribbon: 'morado', shape: 'grand', scale: 1.12, lift: 0 },
};

export const PALETTE = {
  rojo: { base: '#960C1D', light: '#B3263A', dark: '#6E0814', deep: '#4F0610' },
  morado: { base: '#441533', light: '#5E2449', dark: '#2F0E23', deep: '#1F0917' },
  marfil: { base: '#F4EEE8', light: '#FFFFFF', dark: '#D9CEC4', deep: '#BFB1A4' },
};
