import React from 'react';
import { View, Text, Pressable, TextInput, StyleSheet } from 'react-native';
import { C } from './theme';

export function Header({ title, onBack, right }) {
  return (
    <View style={s.header}>
      {onBack ? (
        <Pressable onPress={onBack} hitSlop={14} style={s.back}>
          <Text style={s.backTxt}>‹</Text>
        </Pressable>
      ) : (
        <View style={{ width: 4 }} />
      )}
      <Text style={s.title} numberOfLines={1}>{title}</Text>
      <View>{right}</View>
    </View>
  );
}

export function Button({ label, onPress, kind = 'primary', style }) {
  const bg = kind === 'primary' ? C.primary : kind === 'danger' ? 'transparent' : C.chip;
  const color = kind === 'primary' ? '#fff' : kind === 'danger' ? C.danger : C.ink;
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [s.btn, { backgroundColor: bg, opacity: pressed ? 0.8 : 1 }, style]}>
      <Text style={[s.btnTxt, { color }]}>{label}</Text>
    </Pressable>
  );
}

export function Chip({ label, active, onPress, onRemove }) {
  return (
    <Pressable onPress={onPress} style={[s.chip, active && s.chipActive]}>
      <Text style={[s.chipTxt, active && { color: '#fff' }]}>{label}</Text>
      {onRemove ? (
        <Pressable onPress={onRemove} hitSlop={8}>
          <Text style={[s.chipTxt, { marginLeft: 6 }]}>×</Text>
        </Pressable>
      ) : null}
    </Pressable>
  );
}

export function Field({ label, style, ...props }) {
  return (
    <View style={{ marginBottom: 14 }}>
      <Text style={s.label}>{label}</Text>
      <TextInput placeholderTextColor={C.muted} style={[s.input, style]} {...props} />
    </View>
  );
}

export const s = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.primary, paddingHorizontal: 16, paddingVertical: 14 },
  back: { paddingRight: 12 },
  backTxt: { color: '#fff', fontSize: 32, lineHeight: 32 },
  title: { flex: 1, color: '#fff', fontSize: 22, fontWeight: '700' },
  btn: { paddingVertical: 13, paddingHorizontal: 18, borderRadius: 10, alignItems: 'center' },
  btnTxt: { fontSize: 16, fontWeight: '600' },
  chip: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.chip, borderRadius: 16, paddingHorizontal: 12, paddingVertical: 6, marginRight: 8, marginBottom: 8 },
  chipActive: { backgroundColor: C.primary },
  chipTxt: { color: C.ink, fontSize: 14 },
  label: { color: C.muted, fontSize: 13, marginBottom: 5 },
  input: { backgroundColor: C.card, borderWidth: 1, borderColor: C.line, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, fontSize: 16, color: C.ink },
});
