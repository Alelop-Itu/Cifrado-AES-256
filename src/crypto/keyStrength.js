// Evalúa qué tan robusta es una clave (gestión de claves).
import { colors } from '../theme';

export function evaluateKey(key) {
  if (!key) return { score: 0, label: 'SIN CLAVE', color: colors.dim };
  let score = 0;
  if (key.length >= 8) score++;
  if (key.length >= 14) score++;
  if (/[a-z]/.test(key) && /[A-Z]/.test(key)) score++;
  if (/\d/.test(key)) score++;
  if (/[^A-Za-z0-9]/.test(key)) score++;
  if (key.length < 8) score = Math.min(score, 1);

  if (score <= 1) return { score, label: 'DÉBIL', color: colors.red };
  if (score <= 3) return { score, label: 'MEDIA', color: colors.amber };
  return { score, label: 'FUERTE', color: colors.green };
}