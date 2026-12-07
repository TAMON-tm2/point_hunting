// ポイ活の登録・編集画面
import React, { useEffect, useState } from 'react';
import { Modal, View, Text, TextInput, Pressable, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native';
import { C } from './theme';

export default function ItemModal({ visible, item, onSave, onDelete, onClose }) {
  const [name, setName] = useState('');
  const [url, setUrl] = useState('');
  const [note, setNote] = useState('');
  const [confirmDel, setConfirmDel] = useState(false);

  useEffect(() => {
    if (visible) {
      setName(item ? item.name : '');
      setUrl(item ? item.url || '' : '');
      setNote(item ? item.note || '' : '');
      setConfirmDel(false);
    }
  }, [visible, item]);

  const canSave = name.trim().length > 0;

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <KeyboardAvoidingView style={s.back} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={s.card}>
          <Text style={s.title}>{item ? 'ポイ活を編集' : 'ポイ活を追加'}</Text>

          <Text style={s.label}>名前（必須）</Text>
          <TextInput
            style={s.input}
            value={name}
            onChangeText={setName}
            placeholder="例：楽天ポイントクラブ くじ"
            placeholderTextColor={C.sub}
          />

          <Text style={s.label}>開くURL・アプリリンク（任意）</Text>
          <TextInput
            style={s.input}
            value={url}
            onChangeText={setUrl}
            placeholder="例：https://www.rakuten.co.jp/"
            placeholderTextColor={C.sub}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="url"
          />

          <Text style={s.label}>メモ（任意）</Text>
          <TextInput
            style={[s.input, { minHeight: 56 }]}
            value={note}
            onChangeText={setNote}
            placeholder="例：朝9時更新、1日1回"
            placeholderTextColor={C.sub}
            multiline
          />

          <View style={s.row}>
            {item ? (
              <Pressable
                style={[s.btn, s.del, confirmDel && { backgroundColor: C.danger }]}
                onPress={() => (confirmDel ? onDelete(item.id) : setConfirmDel(true))}
              >
                <Text style={[s.btnText, { color: confirmDel ? '#fff' : C.danger }]}>
                  {confirmDel ? '本当に削除' : '削除'}
                </Text>
              </Pressable>
            ) : (
              <View />
            )}
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <Pressable style={[s.btn, s.cancel]} onPress={onClose}>
                <Text style={[s.btnText, { color: C.text }]}>キャンセル</Text>
              </Pressable>
              <Pressable
                style={[s.btn, s.save, !canSave && { opacity: 0.4 }]}
                disabled={!canSave}
                onPress={() => onSave({ name: name.trim(), url: url.trim(), note: note.trim() })}
              >
                <Text style={[s.btnText, { color: '#fff' }]}>保存</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const s = StyleSheet.create({
  back: { flex: 1, backgroundColor: 'rgba(0,0,0,0.35)', justifyContent: 'center', padding: 20 },
  card: { backgroundColor: '#fff', borderRadius: 14, padding: 18 },
  title: { fontSize: 18, fontWeight: 'bold', color: C.text, marginBottom: 8 },
  label: { fontSize: 13, color: C.sub, marginTop: 10, marginBottom: 4 },
  input: {
    borderWidth: 1,
    borderColor: C.line,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 16,
    color: C.text,
    backgroundColor: C.bg,
  },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 18 },
  btn: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: 8 },
  btnText: { fontSize: 15, fontWeight: 'bold' },
  del: { borderWidth: 1, borderColor: C.danger },
  cancel: { backgroundColor: '#EEE' },
  save: { backgroundColor: C.main },
});
