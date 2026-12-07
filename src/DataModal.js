// データの書き出し・読み込み（バックアップ、機種変更、Expo Go とアプリ版の間の移し替え用）
// ・書き出し：今のデータを文字（JSON）にして、コピーまたは共有する
// ・読み込み：コピーしておいた文字を貼り付けて、今のデータに追加する（今のデータは消さない）
import React, { useState } from 'react';
import { Modal, View, Text, TextInput, Pressable, ScrollView, StyleSheet, Share } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { C } from './theme';

const FORMAT = 'point_hunting';

export function exportText(items, done) {
  return JSON.stringify({ app: FORMAT, version: 1, exportedAt: new Date().toISOString(), items, done });
}

// 読み込んだデータを今のデータに足し合わせる
//   ポイ活：同じ id のものは今のものを残し、無いものだけ追加
//   チェック記録：日付ごとに両方の記録をまとめる
export function mergeData(cur, inc) {
  const ids = new Set(cur.items.map((it) => it.id));
  const added = inc.items.filter((it) => it && it.id && !ids.has(it.id));
  const done = { ...cur.done };
  Object.entries(inc.done || {}).forEach(([k, list]) => {
    if (Array.isArray(list)) done[k] = [...new Set([...(done[k] || []), ...list])];
  });
  return { items: [...cur.items, ...added], done, addedCount: added.length };
}

function parseText(text) {
  let d;
  try {
    d = JSON.parse(text.trim());
  } catch (e) {
    throw new Error('文字の形式が正しくありません。書き出した文字を、最初から最後まで全部貼り付けてください。');
  }
  if (!d || d.app !== FORMAT || !Array.isArray(d.items)) {
    throw new Error('ポイ活チェックで書き出したデータではありません。');
  }
  return { items: d.items, done: d.done && typeof d.done === 'object' ? d.done : {} };
}

export default function DataModal({ visible, items, done, onImport, onClose }) {
  const [tab, setTab] = useState('export'); // 'export' | 'import'
  const [paste, setPaste] = useState('');
  const [msg, setMsg] = useState('');
  const text = visible ? exportText(items, done) : '';
  const days = Object.keys(done).filter((k) => (done[k] || []).length).length;

  const close = () => {
    setPaste('');
    setMsg('');
    setTab('export');
    onClose();
  };
  const copy = async () => {
    try {
      await Clipboard.setStringAsync(text);
      setMsg('コピーしました。読み込む側のアプリで「読み込み」に貼り付けてください。');
    } catch (e) {
      setMsg('コピーできませんでした。「共有」を使うか、下の文字を長押しして全部選んでコピーしてください。');
    }
  };
  const share = async () => {
    try {
      await Share.share({ message: text });
    } catch (e) {
      setMsg('共有できませんでした。「コピー」を使ってください。');
    }
  };
  const pasteFromClipboard = async () => {
    try {
      setPaste(await Clipboard.getStringAsync());
      setMsg('');
    } catch (e) {
      setMsg('貼り付けできませんでした。下の欄を長押しして貼り付けてください。');
    }
  };
  const doImport = () => {
    try {
      const inc = parseText(paste);
      const r = onImport(inc);
      setPaste('');
      setMsg(`読み込みました（ポイ活 ${r.addedCount} 件を追加、チェック記録をまとめました）。`);
    } catch (e) {
      setMsg(e.message);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={close}>
      <View style={s.back}>
        <View style={s.box}>
          <Text style={s.title}>💾 データの書き出し・読み込み</Text>
          <View style={s.tabs}>
            {[
              ['export', '書き出し'],
              ['import', '読み込み'],
            ].map(([k, label]) => (
              <Pressable
                key={k}
                style={[s.tab, tab === k && s.tabOn]}
                onPress={() => {
                  setTab(k);
                  setMsg('');
                }}
              >
                <Text style={[s.tabText, tab === k && { color: '#fff' }]}>{label}</Text>
              </Pressable>
            ))}
          </View>

          {tab === 'export' ? (
            <>
              <Text style={s.desc}>
                今のデータ（ポイ活 {items.length} 件・チェック記録 {days} 日分）を文字にします。コピーか共有をして、読み込む側のアプリの「読み込み」に貼り付けてください。
              </Text>
              <View style={s.row}>
                <Pressable style={[s.btn, s.main]} onPress={copy}>
                  <Text style={[s.btnText, { color: '#fff' }]}>コピー</Text>
                </Pressable>
                <Pressable style={s.btn} onPress={share}>
                  <Text style={s.btnText}>共有</Text>
                </Pressable>
              </View>
              <ScrollView style={s.textBox}>
                <Text selectable style={s.mono}>
                  {text}
                </Text>
              </ScrollView>
            </>
          ) : (
            <>
              <Text style={s.desc}>
                書き出した文字を貼り付けて「読み込む」を押すと、今のデータに追加します（今のデータは消えません）。
              </Text>
              <Pressable style={[s.btn, { alignSelf: 'flex-start' }]} onPress={pasteFromClipboard}>
                <Text style={s.btnText}>コピーした文字を貼り付け</Text>
              </Pressable>
              <TextInput
                style={[s.textBox, s.mono, s.input]}
                multiline
                value={paste}
                onChangeText={setPaste}
                placeholder="ここに貼り付け"
                autoCorrect={false}
                autoCapitalize="none"
              />
              <Pressable style={[s.btn, s.main, !paste.trim() && { opacity: 0.4 }]} disabled={!paste.trim()} onPress={doImport}>
                <Text style={[s.btnText, { color: '#fff' }]}>読み込む</Text>
              </Pressable>
            </>
          )}

          {!!msg && <Text style={s.msg}>{msg}</Text>}
          <Pressable style={[s.btn, { marginTop: 10 }]} onPress={close}>
            <Text style={s.btnText}>閉じる</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const s = StyleSheet.create({
  back: { flex: 1, backgroundColor: 'rgba(0,0,0,0.35)', justifyContent: 'center', padding: 20 },
  box: { backgroundColor: '#fff', borderRadius: 14, padding: 16, maxHeight: '90%' },
  title: { fontSize: 17, fontWeight: 'bold', color: C.text, marginBottom: 10 },
  tabs: { flexDirection: 'row', gap: 8, marginBottom: 10 },
  tab: { flex: 1, paddingVertical: 8, borderRadius: 8, backgroundColor: C.light, alignItems: 'center' },
  tabOn: { backgroundColor: C.main },
  tabText: { fontSize: 14, fontWeight: 'bold', color: C.text },
  desc: { fontSize: 13, color: C.text, lineHeight: 19, marginBottom: 8 },
  row: { flexDirection: 'row', gap: 8, marginBottom: 8 },
  btn: { paddingVertical: 10, paddingHorizontal: 16, borderRadius: 8, backgroundColor: C.light, alignItems: 'center' },
  main: { backgroundColor: C.main, flexGrow: 1 },
  btnText: { fontSize: 14, fontWeight: 'bold', color: C.text },
  textBox: { maxHeight: 160, borderWidth: 1, borderColor: C.line, borderRadius: 8, padding: 8, marginVertical: 8 },
  input: { minHeight: 120, textAlignVertical: 'top' },
  mono: { fontSize: 11, color: C.sub },
  msg: { fontSize: 13, color: C.dark, marginTop: 8, lineHeight: 19 },
});
