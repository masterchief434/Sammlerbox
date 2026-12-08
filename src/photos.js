import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system/legacy';

// Fotos werden dauerhaft im App-Ordner gespeichert. In der Datenbank steht nur der Dateiname,
// weil sich der Pfad des App-Ordners (v. a. unter iOS) ändern kann.
const DIR = FileSystem.documentDirectory + 'photos/';

export const photoUri = (file) => DIR + file;

async function ensureDir() {
  const info = await FileSystem.getInfoAsync(DIR);
  if (!info.exists) await FileSystem.makeDirectoryAsync(DIR, { intermediates: true });
}

async function store(uri) {
  await ensureDir();
  let ext = (uri.split('?')[0].split('.').pop() || 'jpg').toLowerCase();
  if (ext.length > 5) ext = 'jpg';
  const name = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  await FileSystem.copyAsync({ from: uri, to: DIR + name });
  return name;
}

export async function pickFromLibrary() {
  const r = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsMultipleSelection: true,
    quality: 0.7,
  });
  if (r.canceled) return [];
  return Promise.all(r.assets.map((a) => store(a.uri)));
}

export async function takePhoto() {
  const perm = await ImagePicker.requestCameraPermissionsAsync();
  if (!perm.granted) return [];
  const r = await ImagePicker.launchCameraAsync({ quality: 0.7 });
  if (r.canceled) return [];
  return [await store(r.assets[0].uri)];
}

export async function deletePhotoFile(file) {
  try {
    await FileSystem.deleteAsync(DIR + file, { idempotent: true });
  } catch {}
}
