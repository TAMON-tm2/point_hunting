// app.json の設定に、起動のしかたで変える部分を足すファイル
//
// GitHub Pages で出すとき：環境変数 BASE_URL（例 /point_hunting）を渡したときだけ、住所の前にそれを付ける。
//
// 確認用：環境変数 OLD_SCOPE=1 を付けて起動したときだけ、owner と EAS の projectId を外す。
// Expo Go はこの2つでデータの保存先（プロジェクトの識別）を分けているため、
// 外すと EAS に登録する前の識別で開き、以前 Expo Go で作ったデータが見える可能性がある。
// 普段の起動・EAS のビルドでは何も変えない。
module.exports = ({ config }) => {
  if (process.env.BASE_URL) {
    config = { ...config, experiments: { ...(config.experiments || {}), baseUrl: process.env.BASE_URL } };
  }
  if (process.env.OLD_SCOPE !== '1') return config;
  const { owner, ...rest } = config;
  const extra = { ...(rest.extra || {}) };
  delete extra.eas;
  console.log('[OLD_SCOPE] owner と projectId を外して起動します（以前の Expo Go のデータを確認する用）');
  return { ...rest, extra };
};
