// Generación de bytes aleatorios criptográficamente seguros.
// crypto-js no puede generar aleatorios seguros en React Native por sí sola,
// así que usamos el generador nativo del sistema a través de expo-crypto.
import * as ExpoCrypto from 'expo-crypto';
import CryptoJS from 'crypto-js';

// Convierte un Uint8Array al formato WordArray que usa crypto-js.
export function bytesToWordArray(bytes) {
  const words = [];
  for (let i = 0; i < bytes.length; i++) {
    words[i >>> 2] |= bytes[i] << (24 - (i % 4) * 8);
  }
  return CryptoJS.lib.WordArray.create(words, bytes.length);
}

export function randomWordArray(nBytes) {
  return bytesToWordArray(ExpoCrypto.getRandomBytes(nBytes));
}