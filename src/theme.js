// Paleta y tipografía de la terminal retro (verde fósforo sobre negro).
import { Platform } from 'react-native';

export const colors = {
  bg: '#050a05',       // fondo casi negro
  panel: '#0b160c',    // paneles
  green: '#33ff66',    // texto principal (fósforo)
  dim: '#1f9a45',      // texto secundario
  faint: '#0f3d1c',    // bordes y fondos de botones
  amber: '#ffb000',    // advertencias
  red: '#ff5555',      // errores
};

// Fuente monoespaciada del sistema (no requiere descargar fuentes).
export const mono = Platform.select({
  ios: 'Courier',
  android: 'monospace',
  default: 'monospace',
});