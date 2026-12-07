// ポイ活チェック：毎日やるポイ活を登録しておき、その日にやったものにチェックを付ける
// 日付が変わるとチェックは自動で空になる（過去の記録は上の7日間の帯で見られる）
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet, Linking, AppState } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { loadData, saveData } from './src/storage';
import { dateKey, addDays, labelJa, shortJa } from './src/dateUtil';
import { C, MENU_COLORS } from './src/theme';
import { VERSION_LABEL } from './src/version';
import ItemModal from './src/ItemModal';
import PresetModal from './src/PresetModal';
import SettingsMenu, { MenuButton, mergeById } from './src/SettingsMenu';

const KEEP_DAYS = 90; // 記録を残す日数

const newId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

function Main() {
  const [loaded, setLoaded] = useState(false);
  const [items, setItems] = useState([]); // [{id, name, url, note}]
  const [done, setDone] = useState({}); // {'YYYY-MM-DD': [id, ...]}
  const [today, setToday] = useState(dateKey());
  const [selected, setSelected] = useState(dateKey()); // 表示中の日
  const [editing, setEditing] = useState(null); // null=閉じる, 'new'=追加, item=編集
  const [sortMode, setSortMode] = useState(false);
  const [picking, setPicking] = useState(false); // 一覧から選ぶ画面
  const [menuOpen, setMenuOpen] = useState(false); // 右下の ⋮（設定）メニュー
  const firstSave = useRef(true);

  // 読み込み
  useEffect(() => {
    loadData().then((d) => {
      if (d) {
        setItems(d.items || []);
        setDone(d.done || {});
      }
      setLoaded(true);
    });
  }, []);

  // 保存（古い記録は捨てる）
  useEffect(() => {
    if (!loaded) return;
    if (firstSave.current) {
      firstSave.current = false;
      return;
    }
    const limit = dateKey(addDays(new Date(), -KEEP_DAYS));
    const pruned = {};
    Object.keys(done).forEach((k) => {
      if (k >= limit && done[k].length) pruned[k] = done[k];
    });
    saveData({ items, done: pruned });
  }, [items, done, loaded]);

  // 日付が変わったら「今日」を更新（開きっぱなし・復帰時の両方）
  useEffect(() => {
    const check = () => {
      const k = dateKey();
      setToday((prev) => {
        if (prev !== k) {
          setSelected((sel) => (sel === prev ? k : sel));
          return k;
        }
        return prev;
      });
    };
    const timer = setInterval(check, 30 * 1000);
    const sub = AppState.addEventListener('change', (st) => st === 'active' && check());
    return () => {
      clearInterval(timer);
      sub.remove();
    };
  }, []);

  const doneSet = useMemo(() => new Set(done[selected] || []), [done, selected]);
  const countFor = useCallback(
    (k) => {
      const set = new Set(done[k] || []);
      return items.filter((it) => set.has(it.id)).length;
    },
    [done, items]
  );
  const doneCount = countFor(selected);

  // 連続達成日数（今の登録ポイ活をすべて完了した日が何日続いているか）
  const streak = useMemo(() => {
    if (!items.length) return 0;
    let n = 0;
    let d = new Date();
    if (countFor(dateKey(d)) < items.length) d = addDays(d, -1); // 今日がまだでも昨日までの分は数える
    while (countFor(dateKey(d)) >= items.length && n < KEEP_DAYS) {
      n++;
      d = addDays(d, -1);
    }
    return n;
  }, [items, countFor]);

  const toggle = (id) => {
    setDone((prev) => {
      const cur = prev[selected] || [];
      const next = cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id];
      return { ...prev, [selected]: next };
    });
  };

  const openLink = async (url) => {
    let u = url;
    if (!/^[a-z][a-z0-9+.-]*:/i.test(u)) u = `https://${u}`;
    try {
      await Linking.openURL(u);
    } catch (e) {
      // 開けないリンクは何もしない
    }
  };

  // 開くボタン：リンクを開いて、その日のチェックも付ける
  const openAndCheck = (it) => {
    if (!doneSet.has(it.id)) toggle(it.id);
    openLink(it.url);
  };

  const move = (idx, dir) => {
    const j = idx + dir;
    if (j < 0 || j >= items.length) return;
    const next = [...items];
    [next[idx], next[j]] = [next[j], next[idx]];
    setItems(next);
  };

  const saveItem = (v) => {
    if (editing === 'new') {
      setItems([...items, { id: newId(), ...v }]);
    } else {
      setItems(items.map((it) => (it.id === editing.id ? { ...it, ...v } : it)));
    }
    setEditing(null);
  };

  const addPresets = (list) => {
    setItems([...items, ...list.map((v) => ({ id: newId(), name: v.name, url: v.url, note: '' }))]);
    setPicking(false);
  };

  const deleteItem = (id) => {
    setItems(items.filter((it) => it.id !== id));
    setEditing(null);
  };

  // 上の帯：過去6日＋今日
  const days = useMemo(() => {
    const base = new Date();
    return [-6, -5, -4, -3, -2, -1, 0].map((n) => {
      const d = addDays(base, n);
      return { d, k: dateKey(d) };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [today]);

  const selDate = days.find((x) => x.k === selected)?.d || new Date();
  const isToday = selected === today;
  const pct = items.length ? doneCount / items.length : 0;
  const allDone = items.length > 0 && doneCount >= items.length;

  if (!loaded) return <View style={s.root} />;

  return (
    <SafeAreaView style={s.root} edges={['top', 'bottom']}>
      <StatusBar style="dark" />

      {/* ヘッダー */}
      <View style={s.header}>
        <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' }}>
          <Text style={s.title}>🪙 ポイ活チェック</Text>
          <Text style={s.streak}>🔥 連続 {streak} 日</Text>
        </View>
        <Text style={s.date}>
          {labelJa(selDate)}
          {isToday ? '　今日' : '　（過去の日を表示中）'}
        </Text>
        <View style={s.barBack}>
          <View style={[s.barFill, { width: `${pct * 100}%` }, allDone && { backgroundColor: C.done }]} />
        </View>
        <Text style={s.progress}>
          {allDone ? '🎉 全部完了！' : `${doneCount} / ${items.length} 完了`}
        </Text>
      </View>

      {/* 7日間の帯 */}
      <View style={s.week}>
        {days.map(({ d, k }) => {
          const { md, wd, dow } = shortJa(d);
          const n = countFor(k);
          const full = items.length > 0 && n >= items.length;
          const sel = k === selected;
          return (
            <Pressable key={k} style={[s.day, sel && s.daySel]} onPress={() => setSelected(k)}>
              <Text style={[s.dayWd, dow === 0 && { color: C.danger }, dow === 6 && { color: '#1E6FD9' }]}>{wd}</Text>
              <Text style={s.dayMd}>{md}</Text>
              <View style={[s.dot, full ? { backgroundColor: C.done } : n > 0 ? { backgroundColor: C.main } : null]}>
                <Text style={s.dotText}>{full ? '✓' : n > 0 ? n : ''}</Text>
              </View>
            </Pressable>
          );
        })}
      </View>

      {/* チェックリスト */}
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 12, paddingBottom: 24 }}>
        {items.length === 0 && (
          <Text style={s.empty}>
            まだポイ活が登録されていません。{'\n'}下の「＋ 追加」から毎日やるポイ活を登録してください。
          </Text>
        )}
        {items.map((it, idx) => {
          const on = doneSet.has(it.id);
          return (
            <View key={it.id} style={[s.item, on && s.itemOn]}>
              <Pressable
                style={s.itemMain}
                onPress={() => (sortMode ? setEditing(it) : toggle(it.id))}
                onLongPress={() => setEditing(it)}
              >
                {!sortMode && <Text style={[s.check, on && { color: C.done }]}>{on ? '☑' : '☐'}</Text>}
                <View style={{ flex: 1 }}>
                  <Text style={[s.name, on && s.nameOn]} numberOfLines={2}>
                    {it.name}
                  </Text>
                  {!!it.note && (
                    <Text style={s.note} numberOfLines={2}>
                      {it.note}
                    </Text>
                  )}
                </View>
              </Pressable>
              {sortMode ? (
                <View style={{ flexDirection: 'row' }}>
                  <Pressable style={s.arrow} onPress={() => move(idx, -1)}>
                    <Text style={s.arrowText}>↑</Text>
                  </Pressable>
                  <Pressable style={s.arrow} onPress={() => move(idx, 1)}>
                    <Text style={s.arrowText}>↓</Text>
                  </Pressable>
                </View>
              ) : (
                !!it.url && (
                  <Pressable style={s.open} onPress={() => openAndCheck(it)}>
                    <Text style={s.openText}>開く</Text>
                  </Pressable>
                )
              )}
            </View>
          );
        })}
        {items.length > 0 && !sortMode && (
          <Text style={s.hint}>タップでチェック ／ 長押しで編集 ／「開く」はリンクを開いてチェック</Text>
        )}
        {sortMode && <Text style={s.hint}>↑↓で並べ替え ／ タップで編集</Text>}
      </ScrollView>

      {/* 下のボタン */}
      <View style={s.footer}>
        <Pressable style={[s.fBtn, sortMode && { backgroundColor: C.text }]} onPress={() => setSortMode(!sortMode)}>
          <Text style={[s.fBtnText, sortMode && { color: '#fff' }]}>{sortMode ? '完了' : '並べ替え・編集'}</Text>
        </Pressable>
        {!isToday && (
          <Pressable style={s.fBtn} onPress={() => setSelected(today)}>
            <Text style={s.fBtnText}>今日へ</Text>
          </Pressable>
        )}
        <Pressable style={[s.fBtn, s.add]} onPress={() => setPicking(true)}>
          <Text style={[s.fBtnText, { color: '#fff' }]}>＋ 追加</Text>
        </Pressable>
        {/* 設定（データの書き出し・読み込みなど） */}
        <MenuButton onPress={() => setMenuOpen(true)} colors={MENU_COLORS} style={{ alignSelf: 'center' }} />
      </View>
      <Text style={s.version}>{VERSION_LABEL}</Text>

      <SettingsMenu
        visible={menuOpen}
        app="point_hunting"
        accept={['point_hunting']}
        colors={MENU_COLORS}
        summary={`ポイ活 ${items.length} 件・チェック記録 ${Object.keys(done).filter((k) => (done[k] || []).length).length} 日分`}
        getData={() => ({ items, done })}
        onRestore={({ data }) => {
          if (!Array.isArray(data.items)) throw new Error('ポイ活チェックのデータが入っていません。');
          const it = mergeById(items, data.items);
          // チェック記録は日付ごとに両方をまとめる
          const nextDone = { ...done };
          Object.entries(data.done && typeof data.done === 'object' ? data.done : {}).forEach(([k, list]) => {
            if (Array.isArray(list)) nextDone[k] = [...new Set([...(nextDone[k] || []), ...list])];
          });
          setItems(it.list);
          setDone(nextDone);
          return `ポイ活 ${it.added} 件を追加し、チェック記録をまとめました。`;
        }}
        onClose={() => setMenuOpen(false)}
      />

      <PresetModal
        visible={picking}
        registeredNames={items.map((it) => it.name)}
        onAdd={addPresets}
        onManual={() => {
          setPicking(false);
          setEditing('new');
        }}
        onClose={() => setPicking(false)}
      />
      <ItemModal
        visible={editing !== null}
        item={editing === 'new' ? null : editing}
        onSave={saveItem}
        onDelete={deleteItem}
        onClose={() => setEditing(null)}
      />
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <Main />
    </SafeAreaProvider>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  header: { paddingHorizontal: 16, paddingTop: 10, paddingBottom: 8, backgroundColor: C.light },
  title: { fontSize: 20, fontWeight: 'bold', color: C.text },
  streak: { fontSize: 14, color: C.dark, fontWeight: 'bold' },
  date: { fontSize: 14, color: C.sub, marginTop: 2 },
  barBack: { height: 10, borderRadius: 5, backgroundColor: '#fff', marginTop: 8, overflow: 'hidden' },
  barFill: { height: 10, borderRadius: 5, backgroundColor: C.main },
  progress: { fontSize: 14, color: C.text, marginTop: 4, fontWeight: 'bold' },
  week: {
    flexDirection: 'row',
    paddingHorizontal: 6,
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderColor: C.line,
    backgroundColor: '#fff',
  },
  day: { flex: 1, alignItems: 'center', paddingVertical: 4, borderRadius: 8 },
  daySel: { backgroundColor: C.light, borderWidth: 1, borderColor: C.main },
  dayWd: { fontSize: 11, color: C.sub },
  dayMd: { fontSize: 12, color: C.text },
  dot: {
    width: 22,
    height: 22,
    borderRadius: 11,
    marginTop: 3,
    backgroundColor: '#EEE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotText: { fontSize: 11, color: '#fff', fontWeight: 'bold' },
  empty: { textAlign: 'center', color: C.sub, marginTop: 40, lineHeight: 22 },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: C.line,
    marginBottom: 8,
  },
  itemOn: { backgroundColor: '#F1F8F1', borderColor: '#C8E6C9' },
  itemMain: { flex: 1, flexDirection: 'row', alignItems: 'center', padding: 12 },
  check: { fontSize: 24, color: C.sub, marginRight: 10 },
  name: { fontSize: 16, color: C.text },
  nameOn: { color: C.sub, textDecorationLine: 'line-through' },
  note: { fontSize: 12, color: C.sub, marginTop: 2 },
  open: { backgroundColor: C.main, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 8, marginRight: 10 },
  openText: { color: '#fff', fontWeight: 'bold' },
  arrow: { paddingHorizontal: 12, paddingVertical: 10 },
  arrowText: { fontSize: 20, color: C.dark },
  hint: { textAlign: 'center', color: C.sub, fontSize: 12, marginTop: 8 },
  footer: { flexDirection: 'row', gap: 8, padding: 10, borderTopWidth: 1, borderColor: C.line, backgroundColor: '#fff' },
  fBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: C.light,
    alignItems: 'center',
  },
  fBtnText: { fontSize: 15, fontWeight: 'bold', color: C.text },
  add: { backgroundColor: C.main },
  version: { textAlign: 'right', paddingRight: 6, fontSize: 9, color: C.sub, backgroundColor: '#fff' },
});
