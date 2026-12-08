import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, FlatList, Pressable, Modal, TextInput, Alert, StyleSheet } from 'react-native';
import { C } from '../theme';
import { Header, Button } from '../ui';
import { getCategories, addCategory, renameCategory, deleteCategory } from '../db';

export default function CategoriesScreen({ nav }) {
  const [cats, setCats] = useState([]);
  const [modal, setModal] = useState(null); // { id?, name }

  const load = useCallback(async () => setCats(await getCategories()), []);
  useEffect(() => { load(); }, [load]);

  async function save() {
    const name = modal.name.trim();
    if (!name) return;
    if (modal.id) await renameCategory(modal.id, name);
    else await addCategory(name);
    setModal(null);
    load();
  }

  function options(c) {
    Alert.alert(c.name, undefined, [
      { text: 'Umbenennen', onPress: () => setModal({ id: c.id, name: c.name }) },
      { text: 'Löschen', style: 'destructive', onPress: () => confirmDelete(c) },
      { text: 'Abbrechen', style: 'cancel' },
    ]);
  }

  function confirmDelete(c) {
    Alert.alert('Sammlung löschen?', `„${c.name}“ und alle ${c.count} Einträge darin werden endgültig gelöscht.`, [
      { text: 'Abbrechen', style: 'cancel' },
      { text: 'Löschen', style: 'destructive', onPress: async () => { await deleteCategory(c.id); load(); } },
    ]);
  }

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <Header title="Meine Sammlungen" />
      <FlatList
        data={cats}
        keyExtractor={(c) => String(c.id)}
        contentContainerStyle={{ padding: 16, flexGrow: 1 }}
        ListEmptyComponent={
          <Text style={s.empty}>Noch keine Sammlung. Lege z. B. „Bücher“ oder „Münzen“ an, um Einträge zu erfassen.</Text>
        }
        renderItem={({ item: c }) => (
          <Pressable
            onPress={() => nav.push({ name: 'items', params: { category: c } })}
            onLongPress={() => options(c)}
            style={s.row}
          >
            <Text style={s.name}>{c.name}</Text>
            <Text style={s.count}>{c.count} {c.count === 1 ? 'Eintrag' : 'Einträge'}</Text>
          </Pressable>
        )}
      />
      <Text style={s.hint}>Lange auf eine Sammlung tippen: umbenennen oder löschen</Text>
      <View style={{ padding: 16 }}>
        <Button label="Neue Sammlung" onPress={() => setModal({ name: '' })} />
      </View>

      <Modal visible={!!modal} transparent animationType="fade" onRequestClose={() => setModal(null)}>
        <View style={s.overlay}>
          <View style={s.dialog}>
            <Text style={s.dialogTitle}>{modal?.id ? 'Sammlung umbenennen' : 'Neue Sammlung'}</Text>
            <TextInput
              autoFocus
              value={modal?.name}
              onChangeText={(t) => setModal({ ...modal, name: t })}
              placeholder="Name, z. B. Bücher"
              placeholderTextColor={C.muted}
              style={s.input}
              onSubmitEditing={save}
            />
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 14 }}>
              <Button label="Abbrechen" kind="secondary" onPress={() => setModal(null)} style={{ flex: 1 }} />
              <Button label="Speichern" onPress={save} style={{ flex: 1 }} />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const s = StyleSheet.create({
  empty: { color: C.muted, fontSize: 16, lineHeight: 23, marginTop: 40, textAlign: 'center' },
  row: { backgroundColor: C.card, borderRadius: 12, padding: 18, marginBottom: 10, borderLeftWidth: 5, borderLeftColor: C.accent },
  name: { fontSize: 19, fontWeight: '700', color: C.ink },
  count: { color: C.muted, marginTop: 3 },
  hint: { color: C.muted, fontSize: 12, textAlign: 'center' },
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'center', padding: 24 },
  dialog: { backgroundColor: C.bg, borderRadius: 14, padding: 20 },
  dialogTitle: { fontSize: 18, fontWeight: '700', color: C.ink, marginBottom: 12 },
  input: { backgroundColor: C.card, borderWidth: 1, borderColor: C.line, borderRadius: 10, padding: 12, fontSize: 16, color: C.ink },
});
