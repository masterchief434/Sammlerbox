import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, Image, Pressable, TextInput, Alert, KeyboardAvoidingView, Platform, StyleSheet } from 'react-native';
import { C } from '../theme';
import { Header, Button, Chip, Field } from '../ui';
import { getItem, saveItem, getAllTags } from '../db';
import { photoUri, pickFromLibrary, takePhoto, deletePhotoFile } from '../photos';

export default function ItemFormScreen({ nav, category, id }) {
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [year, setYear] = useState('');
  const [notes, setNotes] = useState('');
  const [photos, setPhotos] = useState([]);
  const [tags, setTags] = useState([]);
  const [allTags, setAllTags] = useState([]);
  const [newTag, setNewTag] = useState('');
  const [added, setAdded] = useState([]); // in dieser Sitzung neu hinzugefügte Fotodateien

  useEffect(() => {
    getAllTags().then((t) => setAllTags(t.map((x) => x.name)));
    if (id) {
      getItem(id).then((it) => {
        setTitle(it.title); setSubtitle(it.subtitle || ''); setYear(it.year || '');
        setNotes(it.notes || ''); setPhotos(it.photos); setTags(it.tags);
      });
    }
  }, [id]);

  async function addPhotos(fn) {
    const files = await fn();
    if (files.length) {
      setPhotos((p) => [...p, ...files]);
      setAdded((a) => [...a, ...files]);
    }
  }

  function removePhoto(f) {
    setPhotos((p) => p.filter((x) => x !== f));
  }

  function addTag(name) {
    const n = name.trim();
    if (!n) return;
    if (!tags.some((t) => t.toLowerCase() === n.toLowerCase())) {
      // vorhandene Schreibweise bevorzugen
      const existing = allTags.find((t) => t.toLowerCase() === n.toLowerCase());
      setTags([...tags, existing || n]);
    }
    setNewTag('');
  }

  async function leave() {
    // Nichts gespeichert: in dieser Sitzung hinzugefügte Fotos wieder löschen
    await Promise.all(added.map(deletePhotoFile));
    id ? nav.replace({ name: 'detail', params: { id, category } }) : nav.pop();
  }

  async function save() {
    if (!title.trim()) {
      Alert.alert('Titel fehlt', 'Bitte gib dem Eintrag einen Titel.');
      return;
    }
    const savedId = await saveItem({
      id, categoryId: category.id, title: title.trim(), subtitle: subtitle.trim(),
      year: year.trim(), notes: notes.trim(), photos, tags,
    });
    // Fotos entfernen, die in dieser Sitzung hinzugefügt und wieder verworfen wurden
    await Promise.all(added.filter((f) => !photos.includes(f)).map(deletePhotoFile));
    nav.replace({ name: 'detail', params: { id: savedId, category } });
  }

  const suggestions = allTags.filter((t) => !tags.some((x) => x.toLowerCase() === t.toLowerCase()));

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: C.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Header title={id ? 'Eintrag bearbeiten' : 'Neuer Eintrag'} onBack={leave} />
      <ScrollView contentContainerStyle={{ padding: 16 }} keyboardShouldPersistTaps="handled">
        <Field label="Titel *" value={title} onChangeText={setTitle} placeholder="z. B. Der Herr der Ringe" />
        <Field label="Autor / Hersteller" value={subtitle} onChangeText={setSubtitle} placeholder="optional" />
        <Field label="Jahr" value={year} onChangeText={setYear} placeholder="optional" keyboardType="numbers-and-punctuation" />
        <Field label="Notizen" value={notes} onChangeText={setNotes} placeholder="Zustand, Fundort, Wert ..." multiline style={{ minHeight: 90, textAlignVertical: 'top' }} />

        <Text style={s.section}>Fotos</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 10 }}>
          {photos.map((f) => (
            <View key={f} style={{ marginRight: 10 }}>
              <Image source={{ uri: photoUri(f) }} style={s.photo} />
              <Pressable onPress={() => removePhoto(f)} style={s.remove} hitSlop={6}><Text style={{ color: '#fff', fontWeight: '700' }}>×</Text></Pressable>
            </View>
          ))}
        </ScrollView>
        <View style={{ flexDirection: 'row', gap: 10, marginBottom: 20 }}>
          <Button label="Foto aufnehmen" kind="secondary" onPress={() => addPhotos(takePhoto)} style={{ flex: 1 }} />
          <Button label="Aus Galerie" kind="secondary" onPress={() => addPhotos(pickFromLibrary)} style={{ flex: 1 }} />
        </View>

        <Text style={s.section}>Tags</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
          {tags.map((t) => <Chip key={t} label={t} active onRemove={() => setTags(tags.filter((x) => x !== t))} />)}
        </View>
        <View style={{ flexDirection: 'row', gap: 10, marginBottom: 10 }}>
          <TextInput
            value={newTag}
            onChangeText={setNewTag}
            onSubmitEditing={() => addTag(newTag)}
            placeholder="Neuen Tag eingeben"
            placeholderTextColor={C.muted}
            style={[s.tagInput]}
            returnKeyType="done"
          />
          <Button label="Hinzufügen" kind="secondary" onPress={() => addTag(newTag)} />
        </View>
        {suggestions.length > 0 && (
          <>
            <Text style={s.label}>Vorhandene Tags</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
              {suggestions.map((t) => <Chip key={t} label={t} onPress={() => addTag(t)} />)}
            </View>
          </>
        )}

        <Button label="Speichern" onPress={save} style={{ marginTop: 24 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  section: { fontSize: 17, fontWeight: '700', color: C.ink, marginBottom: 8 },
  label: { color: C.muted, fontSize: 13, marginBottom: 6 },
  photo: { width: 110, height: 110, borderRadius: 10 },
  remove: { position: 'absolute', top: 6, right: 6, width: 24, height: 24, borderRadius: 12, backgroundColor: 'rgba(0,0,0,0.65)', alignItems: 'center', justifyContent: 'center' },
  tagInput: { flex: 1, backgroundColor: C.card, borderWidth: 1, borderColor: C.line, borderRadius: 10, paddingHorizontal: 12, fontSize: 16, color: C.ink },
});
