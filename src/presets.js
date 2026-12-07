// 登録用の「よくあるポイ活」一覧
// url が空のものはアプリで行うもの（登録後に長押し→編集でリンクを入れられます）
export const PRESETS = [
  {
    group: '楽天',
    items: [
      { name: '楽天ポイントクラブ（ポイント確認）', url: 'https://point.rakuten.co.jp/' },
      { name: '楽天ラッキーくじ', url: '' },
      { name: '楽天ウェブ検索', url: 'https://websearch.rakuten.co.jp/' },
      { name: '楽天ポイントスクリーン（アプリ）', url: '' },
    ],
  },
  {
    group: 'dポイント・Ponta・Vポイント',
    items: [
      { name: 'dポイントクラブ（スタンプ・くじ）', url: 'https://dpoint.docomo.ne.jp/' },
      { name: 'Ponta（Pontaリサーチ・ゲーム）', url: 'https://www.ponta.jp/' },
      { name: 'Vポイント（アプリ）', url: '' },
    ],
  },
  {
    group: 'キャッシュレス決済アプリ',
    items: [
      { name: 'PayPay（スクラッチ・クーポン）', url: '' },
      { name: 'au PAY（たぬきの吉日など）', url: '' },
      { name: 'LINEヤフー（くじ・クーポン）', url: '' },
    ],
  },
  {
    group: 'ポイントサイト',
    items: [
      { name: 'ハピタス', url: 'https://hapitas.jp/' },
      { name: 'モッピー', url: 'https://pc.moppy.jp/' },
      { name: 'ポイントインカム', url: 'https://pointi.jp/' },
      { name: 'ちょびリッチ', url: 'https://www.chobirich.com/' },
      { name: 'ECナビ', url: 'https://ecnavi.jp/' },
      { name: 'げん玉', url: 'https://www.gendama.jp/' },
      { name: 'ワラウ', url: 'https://www.warau.jp/' },
    ],
  },
  {
    group: '歩数・移動・アンケート',
    items: [
      { name: 'トリマ（歩数・移動）', url: '' },
      { name: 'Powl（アンケート・歩数）', url: '' },
      { name: 'Coke ON（歩数スタンプ）', url: '' },
      { name: 'マクロミル（アンケート）', url: '' },
    ],
  },
];
