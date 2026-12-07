// 日付まわり（端末の日付で「今日」を決める。日付が変わるとチェックは自動でリセット）
const pad = (n) => String(n).padStart(2, '0');

export function dateKey(d = new Date()) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function addDays(d, n) {
  const x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  x.setDate(x.getDate() + n);
  return x;
}

const WD = ['日', '月', '火', '水', '木', '金', '土'];

export function labelJa(d) {
  return `${d.getMonth() + 1}/${d.getDate()}（${WD[d.getDay()]}）`;
}

export function shortJa(d) {
  return { md: `${d.getMonth() + 1}/${d.getDate()}`, wd: WD[d.getDay()], dow: d.getDay() };
}
