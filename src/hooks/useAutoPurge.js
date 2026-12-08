// Borra automáticamente un valor sensible (la clave) tras un tiempo sin cambios.
// Reduce el tiempo que la clave permanece en memoria y en pantalla.
import { useEffect } from 'react';

export const PURGE_SECONDS = 90;

export function useAutoPurge(value, clear, seconds = PURGE_SECONDS) {
  useEffect(() => {
    if (!value) return undefined;
    const timer = setTimeout(clear, seconds * 1000);
    return () => clearTimeout(timer);
  }, [value, clear, seconds]);
}