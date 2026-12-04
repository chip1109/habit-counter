// ===== 購入リンク（アフィリエイト）の設定 =====
// ここに書いたリンクは、アプリを使う全員の「初期リストの品物」に表示されます。
// 設定したリンクには自動で「PR」表示が付き、画面下に広告である旨の説明が出ます。
// 何も設定しなければ、初期リストの品物に購入リンクは出ません。
'use strict';
const SHOP = {
  // AmazonアソシエイトのトラッキングID（例：'yourname-22'）。
  // 設定すると、下の q がある品物に「Amazonで探す」リンクが付きます。
  amazonTag: 'chip1109kin-22',

  // 品物ごとのリンク。url を書くと amazonTag より優先されます
  // （楽天アフィリエイトなど、各サービスで発行した商品リンクをそのまま貼れます）。
  // q はAmazonで検索するときの言葉。null の品物（旅行・外食など）には検索リンクを付けません。
  items: {
    coffee:    { q: '缶コーヒー 箱買い', url: '' },
    ramen:     { q: null,               url: '' },
    movie:     { q: null,               url: '' },
    yakiniku:  { q: null,               url: '' },
    earphones: { q: 'ワイヤレスイヤホン', url: '' },
    onsen:     { q: null,               url: '' },
    game:      { q: 'ゲーム機 本体',      url: '' },
    travel:    { q: null,               url: '' },
    laptop:    { q: 'ノートパソコン',     url: '' },
    hawaii:    { q: null,               url: '' },
    car:       { q: null,               url: '' }
  }
};
