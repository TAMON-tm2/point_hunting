// 「＋ 追加」で開く画面：よくあるポイ活の一覧から選んで登録（複数選択可）
// 一覧にないものは「自分で入力する」から登録
import React, { useEffect, useState } from 'react';
import { Modal, View, Text, Pressable, ScrollView, StyleSheet } from 'react-native';
import { C } from './theme';
import { PRESETS } from './presets';

export default function PresetModal({ visible, registeredNames, onAdd, onManual, onClose }) {
  const [picked, setPicked] = useState([]); // 選んだ名前

  useEffect(() => {
    if (visible) setPicked([]);
  }, [visible]);

  const toggle = (name) =>
    setPicked((p) => (p.includes(name) ? p.filter((x) => x !== name) : [...p, name]));

  const add = () => {
    const list = [];
    PRESETS.forEach((g) => g.items.forEach((it) => picked.includes(it.name) && list.push(it)));
    onAdd(list);
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={s.back}>
        <View style={s.card}>
          <Text style={s.title}>ポイ活を一覧から選ぶ</Text>
          <Text style={s.sub}>タップで選択（複数OK）</Text>

          <ScrollView style={{ flexGrow: 0 }} contentContainerStyle={{ paddingBottom: 8 }}>
            {PRESETS.map((g) => (
              <View key={g.group}>
                <Text style={s.group}>{g.group}</Text>
                {g.items.map((it) => {
                  const reg = registeredNames.includes(it.name);
                  const on = picked.includes(it.name);
                  return (
                    <Pressable
                      key={it.name}
                      style={[s.row, on && s.rowOn, reg && { opacity: 0.45 }]}
                      disabled={reg}
                      onPress={() => toggle(it.name)}
                    >
                      <Text style={[s.check, on && { color: C.main }]}>{reg ? '✓' : on ? '☑' : '☐'}</Text>
                      <View style={{ flex: 1 }}>
                        <Text style={s.name}>{it.name}</Text>
                        <Text style={s.url} numberOfLines={1}>
                          {reg ? '登録済み' : it.url || 'アプリで行う'}
                        </Text>
                      </View>
                    </Pressable>
                  );
                })}
              </View>
            ))}
          </ScrollView>

          <Pressable style={s.manual} onPress={onManual}>
            <Text style={s.manualText}>✏️ 一覧にないものを自分で入力する</Text>
          </Pressable>

          <View style={s.btnRow}>
            <Pressable style={[s.btn, { backgroundColor: '#EEE' }]} onPress={onClose}>
              <Text style={[s.btnText, { color: C.text }]}>キャンセル</Text>
            </Pressable>
            <Pressable
              style={[s.btn, { backgroundColor: C.main }, !picked.length && { opacity: 0.4 }]}
              disabled={!picked.length}
              onPress={add}
            >
              <Text style={[s.btnText, { color: '#fff' }]}>
                {picked.length ? `${picked.length}件を追加` : '追加'}
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const s = StyleSheet.create({
  back: { flex: 1, backgroundColor: 'rgba(0,0,0,0.35)', justifyContent: 'center', padding: 16 },
  card: { backgroundColor: '#fff', borderRadius: 14, padding: 16, maxHeight: '92%' },
  title: { fontSize: 18, fontWeight: 'bold', color: C.text },
  sub: { fontSize: 12, color: C.sub, marginBottom: 4 },
  group: { fontSize: 13, fontWeight: 'bold', color: C.dark, marginTop: 12, marginBottom: 4 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 8,
    borderRadius: 8,
    marginBottom: 4,
    backgroundColor: C.bg,
  },
  rowOn: { backgroundColor: C.light, borderWidth: 1, borderColor: C.main },
  check: { fontSize: 20, color: C.sub, marginRight: 8, width: 22 },
  name: { fontSize: 15, color: C.text },
  url: { fontSize: 11, color: C.sub },
  manual: { paddingVertical: 10, alignItems: 'center', borderTopWidth: 1, borderColor: C.line, marginTop: 4 },
  manualText: { fontSize: 14, color: C.dark, fontWeight: 'bold' },
  btnRow: { flexDirection: 'row', justifyContent: 'flex-end', gap: 8, marginTop: 6 },
  btn: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 8 },
  btnText: { fontSize: 15, fontWeight: 'bold' },
});
