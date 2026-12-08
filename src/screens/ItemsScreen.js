import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, Pressable, Image, TextInput, ScrollView, StyleSheet } from 'react-native';
import { C } from '../theme';
import { Header, Button, Chip } from '../ui';
import { getItems, getTagsForCategory } from '../db';
import { photoUri } from '../photos';

export default function ItemsScreen({ nav, category }) {
  const [items, setItems] = useState([]);
  const [tags, setTags] = useState([]);
  const [search, setSearch] = useState('');
  const [tagId, setTagId] = useState(null);

  useEffect(() => {
    getTagsForCategory(category.id).then(setTags);
  }, [category.id]);

  useEffect(() => {
    getItems(category.id, search, tagId).then(setItems);
  }, [category.id, search, tagId]);

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <Header title={category.name} onBack={nav.pop} />
      <View style={{ padding: 16, paddingBottom: 8 }}>
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Suchen (Titel, Notizen, Tags)"
          placeholderTextColor={C.muted}
          style={s.search}
        />
        {tags.length > 0 && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 10 }}>
            {tags.map((t) => (
              <Chip key={t.id} label={t.name} active={tagId === t.id} onPress={() => setTagId(tagId === t.id ? null : t.id)} />
            ))}
          </ScrollView>
        )}
      </View>

      <FlatList
        data={items}
        keyExtractor={(i) => String(i.id)}
        contentContainerStyle={{ padding: 16, paddingTop: 4, flexGrow: 1 }}
        ListEmptyComponent={
          <Text style={s.empty}>
            {search || tagId ? 'Nichts gefunden. Passe Suche oder Tag-Filter an.' : 'Diese Sammlung ist noch leer. Füge den ersten Eintrag hinzu.'}
          </Text>
        }
        renderItem={({ item }) => (
          <Pressable onPress={() => nav.push({ name: 'detail', params: { id: item.id, category } })} style={s.row}>
            {item.cover ? (
              <Image source={{ uri: photoUri(item.cover) }} style={s.thumb} />
            ) : (
              <View style={[s.thumb, s.noThumb]}><Text style={{ color: C.muted }}>Kein Foto</Text></View>
            )}
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={s.title} numberOfLines={2}>{item.title}</Text>
              {item.subtitle ? <Text style={s.sub} numberOfLines={1}>{item.subtitle}</Text> : null}
              {item.year ? <Text style={s.sub}>{item.year}</Text> : null}
            </View>
          </Pressable>
        )}
      />
      <View style={{ padding: 16 }}>
        <Button label="Neuer Eintrag" onPress={() => nav.push({ name: 'form', params: { category } })} />
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  search: { backgroundColor: C.card, borderWidth: 1, borderColor: C.line, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, fontSize: 16, color: C.ink },
  empty: { color: C.muted, fontSize: 16, lineHeight: 23, marginTop: 40, textAlign: 'center' },
  row: { flexDirection: 'row', backgroundColor: C.card, borderRadius: 12, padding: 10, marginBottom: 10, alignItems: 'center' },
  thumb: { width: 72, height: 72, borderRadius: 8 },
  noThumb: { backgroundColor: C.chip, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 17, fontWeight: '700', color: C.ink },
  sub: { color: C.muted, marginTop: 2 },
});
