# point_hunting（ポイ活チェック）

毎日やるポイ活を登録しておき、その日にやったものにチェックを付けるアプリです。
日付が変わるとチェックは自動で空になり、上の7日間の帯で過去の達成状況を見られます。

**Web版**：https://tamon-tm2.github.io/point_hunting/ （ブラウザで開けます。データはそのブラウザの中にだけ保存されます）

## 使い方
- 「＋ 追加」：ポイ活を登録（名前・開くURL/アプリリンク・メモ）
- 行をタップ：チェックの付け外し
- 行を長押し：編集・削除
- 「開く」：登録したリンクを開いて、同時にチェック
- 「並べ替え・編集」：↑↓で順番を変更
- 上の帯の日付をタップ：その日のチェックを見る・付け忘れを直す
- 🔥連続：登録したポイ活を全部完了した日が何日続いているか

## 起動（PowerShell）
```
cd point_hunting
npm install
npx expo start
```
Expo Go で QR コードを読み取ります。

## APK を作る（EAS）
```
eas init        # 初回のみ（app.json に projectId が入ります）
eas build -p android --profile preview
```

## Web版の公開

main に push すると、GitHub Actions（.github/workflows/pages.yml）が Web 版を書き出して GitHub Pages に公開します。

## ライセンス

MIT License（LICENSE を見てください）。
