// データのバックアップと復元（機種変更、Expo Go とアプリ版の間の移し替えなど）
// ・バックアップ：今のデータをファイル（JSON）にして保存する（保存先は共有メニューで選ぶ。Web 版はダウンロード）
// ・復元：保存したファイルを選んで、今のデータに追加する（今のデータは消さない）
// ・その他の方法：ファイルを使えないとき用に、文字のコピー・貼り付けでも移せる
import React, { useState } from 'react';
import { Modal, View, Text, TextInput, Pressable, ScrollView, StyleSheet, Share, ActivityIndicator } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { saveBackupFile, pickBackupFile } from './backupFile';
import { dateKey } from './dateUtil';
import { C } from './theme';

const FORMAT = 'point_hunting';

export function exportText(items, done) {
  return JSON.stringify({ app: FORMAT, version: 1, exportedAt: new Date().toISOString(), items, done }, null, 2);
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

export function parseText(text) {
  let d;
  try {
    d = JSON.parse(String(text).trim());
  } catch (e) {
    throw new Error('バックアップの形式が正しくありません。ポイ活チェックで保存したファイル（または文字の全部）を選んでください。');
  }
  if (!d || d.app !== FORMAT || !Array.isArray(d.items)) {
    throw new Error('ポイ活チェックで保存したバックアップではありません。');
  }
  return { items: d.items, done: d.done && typeof d.done === 'object' ? d.done : {} };
}

export default function DataModal({ visible, items, done, onImport, onClose }) {
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null); // { text, ok }
  const [more, setMore] = useState(false); // その他の方法（コピー・貼り付け）
  const [paste, setPaste] = useState('');
  const days = Object.keys(done).filter((k) => (done[k] || []).length).length;

  const close = () => {
    setMsg(null);
    setMore(false);
    setPaste('');
    onClose();
  };
  const importText = (text) => {
    const r = onImport(parseText(text));
    setMsg({ ok: true, text: `復元しました。ポイ活 ${r.addedCount} 件を追加し、チェック記録をまとめました。` });
  };

  const backup = async () => {
    setBusy(true);
    setMsg(null);
    try {
      await saveBackupFile(`point_hunting_${dateKey()}.json`, exportText(items, done));
      setMsg({ ok: true, text: '保存先に送りました。Google ドライブなど、あとで取り出せる場所に保存したか確認してください。' });
    } catch (e) {
      setMsg({ ok: false, text: `保存できませんでした：${e.message}` });
    }
    setBusy(false);
  };
  const restore = async () => {
    setBusy(true);
    setMsg(null);
    try {
      const text = await pickBackupFile();
      if (text != null) importText(text);
    } catch (e) {
      setMsg({ ok: false, text: e.message });
    }
    setBusy(false);
  };

  // ---- その他の方法（文字のコピー・貼り付け） ----
  const copy = async () => {
    try {
      await Clipboard.setStringAsync(exportText(items, done));
      setMsg({ ok: true, text: 'コピーしました。移したい側で「貼り付けて復元」を使ってください。' });
    } catch (e) {
      setMsg({ ok: false, text: 'コピーできませんでした。' });
    }
  };
  const shareText = async () => {
    try {
      await Share.share({ message: exportText(items, done) });
    } catch (e) {
      setMsg({ ok: false, text: '共有できませんでした。' });
    }
  };
  const pasteRestore = async () => {
    try {
      const text = paste.trim() ? paste : await Clipboard.getStringAsync();
      importText(text);
      setPaste('');
    } catch (e) {
      setMsg({ ok: false, text: e.message });
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={close}>
      <View style={s.back}>
        <View style={s.box}>
          <ScrollView contentContainerStyle={{ paddingBottom: 4 }} keyboardShouldPersistTaps="handled">
            <Text style={s.title}>💾 バックアップ・復元</Text>
            <Text style={s.now}>
              今のデータ：ポイ活 {items.length} 件・チェック記録 {days} 日分
            </Text>

            <Pressable style={[s.big, s.main, busy && s.off]} disabled={busy} onPress={backup}>
              <Text style={s.bigText}>📤 バックアップ（ファイルに保存）</Text>
              <Text style={s.bigSub}>保存先を選べます（Google ドライブ・メール・LINE など）</Text>
            </Pressable>
            <Pressable style={[s.big, s.sub, busy && s.off]} disabled={busy} onPress={restore}>
              <Text style={[s.bigText, { color: C.text }]}>📥 復元（ファイルから読み込み）</Text>
              <Text style={[s.bigSub, { color: C.sub }]}>保存したファイルを選ぶと、今のデータに追加します</Text>
            </Pressable>
            {busy && <ActivityIndicator color={C.main} style={{ marginTop: 6 }} />}
            {!!msg && <Text style={[s.msg, !msg.ok && { color: C.danger }]}>{msg.text}</Text>}

            <Text style={s.tip}>
              機種変更のときは、古い端末で「バックアップ」して Google ドライブに保存し、新しい端末で「復元」してそのファイルを選んでください。
            </Text>

            <Pressable onPress={() => setMore(!more)} hitSlop={6}>
              <Text style={s.moreLink}>{more ? '▲' : '▼'} その他の方法（文字のコピー・貼り付け）</Text>
            </Pressable>
            {more && (
              <View style={s.moreBox}>
                <View style={s.row}>
                  <Pressable style={s.small} onPress={copy}>
                    <Text style={s.smallText}>文字をコピー</Text>
                  </Pressable>
                  <Pressable style={s.small} onPress={shareText}>
                    <Text style={s.smallText}>文字を共有</Text>
                  </Pressable>
                </View>
                <TextInput
                  style={s.input}
                  multiline
                  value={paste}
                  onChangeText={setPaste}
                  placeholder="ここに貼り付け（空のままなら、コピー中の文字を使います）"
                  autoCorrect={false}
                  autoCapitalize="none"
                />
                <Pressable style={s.small} onPress={pasteRestore}>
                  <Text style={s.smallText}>貼り付けて復元</Text>
                </Pressable>
              </View>
            )}
          </ScrollView>
          <Pressable style={s.close} onPress={close}>
            <Text style={s.closeText}>閉じる</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const s = StyleSheet.create({
  back: { flex: 1, backgroundColor: 'rgba(0,0,0,0.35)', justifyContent: 'center', padding: 20 },
  box: { backgroundColor: '#fff', borderRadius: 14, padding: 16, maxHeight: '90%' },
  title: { fontSize: 18, fontWeight: 'bold', color: C.text },
  now: { fontSize: 13, color: C.sub, marginTop: 4, marginBottom: 12 },
  big: { borderRadius: 12, paddingVertical: 14, paddingHorizontal: 14, marginBottom: 10 },
  main: { backgroundColor: C.main },
  sub: { backgroundColor: C.light, borderWidth: 1, borderColor: C.line },
  off: { opacity: 0.5 },
  bigText: { fontSize: 16, fontWeight: 'bold', color: '#fff' },
  bigSub: { fontSize: 12, color: '#fff', marginTop: 3 },
  msg: { fontSize: 13, color: C.done, marginTop: 4, lineHeight: 19, fontWeight: 'bold' },
  tip: { fontSize: 12, color: C.sub, marginTop: 10, lineHeight: 18 },
  moreLink: { fontSize: 12, color: C.dark, marginTop: 14, textDecorationLine: 'underline' },
  moreBox: { marginTop: 8, padding: 10, borderRadius: 10, backgroundColor: C.bg, gap: 8 },
  row: { flexDirection: 'row', gap: 8 },
  small: { flex: 1, paddingVertical: 9, borderRadius: 8, backgroundColor: '#fff', borderWidth: 1, borderColor: C.line, alignItems: 'center' },
  smallText: { fontSize: 13, fontWeight: 'bold', color: C.text },
  input: {
    minHeight: 70,
    maxHeight: 120,
    borderWidth: 1,
    borderColor: C.line,
    borderRadius: 8,
    padding: 8,
    fontSize: 11,
    color: C.sub,
    backgroundColor: '#fff',
    textAlignVertical: 'top',
  },
  close: { marginTop: 10, paddingVertical: 11, borderRadius: 8, backgroundColor: C.light, alignItems: 'center' },
  closeText: { fontSize: 15, fontWeight: 'bold', color: C.text },
});
