// Núcleo criptográfico de la app.
//
// CONFIDENCIALIDAD: AES-256 en modo CBC con un IV aleatorio por mensaje.
// INTEGRIDAD:       HMAC-SHA256 sobre todo el paquete (esquema Encrypt-then-MAC).
// GESTIÓN DE CLAVES: la clave nunca se usa directamente; se deriva con
//                   PBKDF2-SHA256 + sal aleatoria, y nunca se guarda en el equipo.
//
// Formato del paquete cifrado (texto, fácil de copiar y compartir):
//   FO1.<sal_base64>.<iv_base64>.<cifrado_base64>.<hmac_hex>
import CryptoJS from 'crypto-js';
import { randomWordArray } from './random';

export const VERSION = 'FO1';
const SALT_BYTES = 16;     // 128 bits de sal
const IV_BYTES = 16;       // 128 bits = tamaño de bloque de AES
const KEY_WORDS = 8;       // 8 palabras de 32 bits = 256 bits
// Iteraciones de PBKDF2: más iteraciones = más difícil un ataque de fuerza bruta,
// pero más lento en el teléfono (crypto-js corre en JavaScript puro).
export const ITERATIONS = 5000;

const B64 = CryptoJS.enc.Base64;
const B64_REGEX = /^[A-Za-z0-9+/]+={0,2}$/;

// Deriva DOS claves independientes de la contraseña: una para cifrar (AES)
// y otra para autenticar (HMAC). Usar la misma clave para ambas es mala práctica.
function deriveKeys(passphrase, salt) {
  const material = CryptoJS.PBKDF2(passphrase, salt, {
    keySize: KEY_WORDS * 2,
    iterations: ITERATIONS,
    hasher: CryptoJS.algo.SHA256,
  });
  const encKey = CryptoJS.lib.WordArray.create(material.words.slice(0, KEY_WORDS), 32);
  const macKey = CryptoJS.lib.WordArray.create(material.words.slice(KEY_WORDS, KEY_WORDS * 2), 32);
  return { encKey, macKey };
}

// Comparación en tiempo constante (evita ataques de temporización).
function safeEqual(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export function encrypt(plaintext, passphrase) {
  if (!plaintext) throw new Error('No hay texto para cifrar.');
  if (!passphrase) throw new Error('Ingresa una clave.');

  const salt = randomWordArray(SALT_BYTES);
  const iv = randomWordArray(IV_BYTES);
  const { encKey, macKey } = deriveKeys(passphrase, salt);

  const ciphertext = CryptoJS.AES.encrypt(CryptoJS.enc.Utf8.parse(plaintext), encKey, {
    iv,
    mode: CryptoJS.mode.CBC,
    padding: CryptoJS.pad.Pkcs7,
  }).ciphertext;

  const header = [VERSION, salt.toString(B64), iv.toString(B64), ciphertext.toString(B64)].join('.');
  const mac = CryptoJS.HmacSHA256(header, macKey).toString(CryptoJS.enc.Hex);
  return `${header}.${mac}`;
}

export function decrypt(packageText, passphrase) {
  if (!passphrase) throw new Error('Ingresa la clave.');
  const parts = (packageText || '').trim().split('.');
  if (parts.length !== 5 || parts[0] !== VERSION) {
    throw new Error('Formato no reconocido. Pega el paquete completo (empieza con FO1.).');
  }
  const [, saltB64, ivB64, ctB64, mac] = parts;
  if (![saltB64, ivB64, ctB64].every((p) => B64_REGEX.test(p)) || !/^[0-9a-f]{64}$/.test(mac)) {
    throw new Error('El paquete está dañado o incompleto.');
  }

  const salt = B64.parse(saltB64);
  const iv = B64.parse(ivB64);
  const { encKey, macKey } = deriveKeys(passphrase, salt);

  // 1) Verificar integridad ANTES de descifrar.
  const header = parts.slice(0, 4).join('.');
  const expected = CryptoJS.HmacSHA256(header, macKey).toString(CryptoJS.enc.Hex);
  if (!safeEqual(expected, mac)) {
    throw new Error('INTEGRIDAD COMPROMETIDA: clave incorrecta o mensaje alterado.');
  }

  // 2) Descifrar.
  const params = CryptoJS.lib.CipherParams.create({ ciphertext: B64.parse(ctB64) });
  const decrypted = CryptoJS.AES.decrypt(params, encKey, {
    iv,
    mode: CryptoJS.mode.CBC,
    padding: CryptoJS.pad.Pkcs7,
  });
  try {
    return decrypted.toString(CryptoJS.enc.Utf8);
  } catch (e) {
    throw new Error('No se pudo descifrar el mensaje.');
  }
}

// Genera una clave aleatoria fuerte (18 bytes = 144 bits, 24 caracteres).
export function generateKey() {
  return randomWordArray(18).toString(B64);
}

// Huella corta de la clave (SHA-256, 8 caracteres) para comprobar que
// emisor y receptor usan la misma clave SIN revelarla.
export function keyFingerprint(passphrase) {
  if (!passphrase) return '--------';
  return CryptoJS.SHA256(passphrase).toString(CryptoJS.enc.Hex).slice(0, 8).toUpperCase();
}