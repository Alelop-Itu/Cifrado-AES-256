// Bóveda local: guarda SOLO paquetes ya cifrados (nunca texto plano ni claves).
// Aporta DISPONIBILIDAD: los mensajes siguen accesibles sin internet
// y después de cerrar la app.
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@cifrado_fallout/boveda';

export async function listEntries() {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}

export async function addEntry(label, data) {
  const entries = await listEntries();
  const entry = {
    id: String(Date.now()),
    label: label || 'SIN NOMBRE',
    data,
    createdAt: new Date().toISOString(),
  };
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify([entry, ...entries]));
  return entry;
}

export async function removeEntry(id) {
  const entries = await listEntries();
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(entries.filter((e) => e.id !== id)));
}