import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, Image, Pressable, Modal, Alert, StyleSheet, useWindowDimensions } from 'react-native';
import { C } from '../theme';
import { Header, Button, Chip } from '../ui';
import { getItem, deleteItem } from '../db';
import { photoUri } from '../photos';

export default function ItemDetailScreen({ nav, id, category }) {
  const [item, setItem] = useState(null);
  const [big, setBig] = useState(null);
  const { width } = useWindowDimensions();

  useEffect(() => { getItem(id).then(setItem); }, [id]);
  if (!item) return <View style={{ flex: 1, backgroundColor: C.bg }}><Header title="" onBack={nav.pop} /></View>;

  function confirmDelete() {
    Alert.alert('Eintrag löschen?', `„${item.title}“ wird mit allen Fotos endgültig gelöscht.`, [
      { text: 'Abbrechen', style: 'cancel' },
      { text: 'Löschen', style: 'destructive', onPress: async () => { await deleteItem(id); nav.pop(); } },
    ]);
  }

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <Header title={category.name} onBack={nav.pop} />
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        {item.photos.length > 0 && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 16 }}>
            {item.photos.map((f) => (
              <Pressable key={f} onPress={() => setBig(f)}>
                <Image source={{ uri: photoUri(f) }} style={{ width: width * 0.7, height: width * 0.7, borderRadius: 12, marginRight: 10 }} />
              </Pressable>
            ))}
          </ScrollView>
        )}
        <Text style={s.title}>{item.title}</Text>
        {item.subtitle ? <Text style={s.sub}>{item.subtitle}</Text> : null}
        {item.year ? <Text style={s.sub}>{item.year}</Text> : null}

        {item.tags.length > 0 && (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 14 }}>
            {item.tags.map((t) => <Chip key={t} label={t} />)}
          </View>
        )}

        {item.notes ? (
          <View style={s.notes}>
            <Text style={s.notesLabel}>Notizen</Text>
            <Text style={s.notesTxt}>{item.notes}</Text>
          </View>
        ) : null}

        <View style={{ marginTop: 24, gap: 10 }}>
          <Button label="Bearbeiten" onPress={() => nav.replace({ name: 'form', params: { category, id } })} />
          <Button label="Eintrag löschen" kind="danger" onPress={confirmDelete} />
        </View>
      </ScrollView>

      <Modal visible={!!big} transparent animationType="fade" onRequestClose={() => setBig(null)}>
        <Pressable style={s.overlay} onPress={() => setBig(null)}>
          {big && <Image source={{ uri: photoUri(big) }} style={{ width: '100%', height: '100%' }} resizeMode="contain" />}
        </Pressable>
      </Modal>
    </View>
  );
}

const s = StyleSheet.create({
  title: { fontSize: 26, fontWeight: '800', color: C.ink },
  sub: { fontSize: 16, color: C.muted, marginTop: 4 },
  notes: { backgroundColor: C.card, borderRadius: 12, padding: 14, marginTop: 18 },
  notesLabel: { color: C.muted, fontSize: 13, marginBottom: 6 },
  notesTxt: { color: C.ink, fontSize: 16, lineHeight: 23 },
  overlay: { flex: 1, backgroundColor: '#000' },
});
