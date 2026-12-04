<p align="center"><a href="../README.md">English</a> &middot; <a href="README.pt-BR.md">Português</a> &middot; <a href="README.es.md">Español</a> &middot; <b>日本語</b></p>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="../assets/banner-dark.svg">
    <img src="../assets/banner.svg" width="880" alt="pixelotter のバナー: 絵を描くカワウソの Otto と pixelotter のロゴ、ゆっくり流れる光漏れ">
  </picture>
</p>

<h1 align="center">pixelotter</h1>

<p align="center">ブラウザで動く無料のオープンソース写真編集ソフトです。レイヤーとマスク、PSD と TIFF、端末の中で動く背景除去、オフライン利用、そして友だちとのリアルタイム共同編集をブラウザ同士の直接接続で行えます。アカウント不要で、何もアップロードされません。</p>

<p align="center">
  <a href="https://kwy404.github.io/pixelotter/app/"><b>エディタを開く</b></a> &middot;
  <a href="https://kwy404.github.io/pixelotter/ja/">ウェブサイト</a> &middot;
  <a href="../CHANGELOG.md">変更履歴</a>
</p>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="../assets/features-dark.svg">
    <img src="../assets/features.svg" width="880" alt="機能を並べたコンタクトシート。コマが一枚ずつ現像されていきます">
  </picture>
</p>

## できること

- **ワークスペース:** メニューバー、オプションバー、ツールバー、ドッキングできるパネル(レイヤー、チャンネル、プロパティ、色調補正、ヒストリー、カラー、スウォッチ、パス、アクション、情報)とドキュメントタブ。クイックモードでは、スマートフォンでもワンタップの編集がすぐ手の届くところにあります。
- **レイヤー:** グループ、描画モード、不透明度と塗り、レイヤーマスク、クリッピング、調整レイヤーと塗りつぶしレイヤー、レイヤースタイル。
- **選択範囲:** 長方形、楕円形、なげなわ、多角形なげなわ、自動選択とクイック選択。ぼかし、拡張、縮小、境界線の調整、チャンネルからの選択にも対応。
- **ツール:** ブラシ、鉛筆、消しゴム、コピースタンプ、修復ブラシ、覆い焼き、焼き込み、スポンジ、指先、グラデーション、塗りつぶし、文字、シェイプ、ペン、切り抜き、自由変形。
- **フィルター:** レベル補正、トーンカーブなどの色調補正、ぼかし、シャープ、ノイズ、変形、表現手法の各グループ、ゆがみ、コンテンツに応じた塗りつぶし、そして端末の中で動く切り抜きモデル。
- **ヒストリー:** 無制限の取り消し、ヒストリーパネル、このブラウザへの自動保存と復元。
- **ファイル:** レイヤー付きの PSD と PSB の読み書き、TIFF(CMYK 対応)、PNG と APNG、JPEG、ブラウザが書き出せる場合は WebP と AVIF、GIF、BMP、ICO、TGA、PDF、そしてプロジェクトファイル `.pxo`。HDR、EXR、Netpbm、カメラ RAW のプレビューは読み込みのみです。
- **印刷:** おおよその CMYK ソフトプルーフ、色域外警告、CMYK TIFF の書き出し。
- **いっしょに:** 6 つの単語、QR コード、またはリンクで最大 5 人の友だちを招待できます。全員が同じドキュメントをライブカーソルとレイヤーごとのロック付きで編集し、ルームにはチャット、ノイズ抑制付きの音声、カメラ、画面共有があります。
- **どこでも右クリック:** キャンバス、レイヤー、チャットのメッセージ、参加者にコンテキストメニュー。長押しとメニューキーでも開けます。

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="../assets/illustrations/together-dark.svg">
    <img src="../assets/illustrations/together.svg" width="640" alt="Otto と二人の友だちが一枚の写真を囲み、それぞれ自分のカーソルを持っています">
  </picture>
</p>

## 友だちを招待する

**いっしょに編集** をクリックします。ルームには 6 つの単語、QR コード、コピーボタン付きの招待リンクが表示されます。3 つとも同じ単語を運びます。リンクでは単語が `#` 記号のあと(`app/#join=word-word-word-word-word-word`)に置かれ、ブラウザはこの部分をサーバーに送りません。アプリは読み取るとすぐアドレスバーから消します。

単語からは鍵が作られ、接続のハンドシェイクが公開 MQTT リレーを通るあいだ、それを封印します。リレーに見えるのは暗号化されたデータだけです。そのあとはすべて WebRTC でブラウザ同士が直接つながり、DTLS で暗号化されます。リンクを開くか、コードをスキャンするか、単語を入力した人はすぐに参加できます。封印されたハンドシェイクに応答できるのは単語を持つ人だけなので、確認したり読み上げたりする手順はありません。友だちにファイルのコピーを送るときも同じです。接続ごとに 6 つの安全確認用の単語も両方の画面に表示されます。これは任意の確認で、一致すれば間に誰もいないことがわかります。

## 正直な制限

- CMYK は一般的なコート紙の印刷モデルによる近似です。ICC カラーエンジンはないため、印刷所向けの校正ではなくプレビューです。
- ほかのアプリで作られた PSD のスマートオブジェクト、ベクトルシェイプ、編集可能なテキストはピクセルとして開きます。32 ビットの PSD には対応していません。
- AVIF と WebP の書き出しはブラウザしだいです。書き出せない形式はアプリが知らせます。
- 切り抜きモデル(U2-Netp、Apache 2.0)とそのランタイムは最初に一度だけ、約 16 MB ダウンロードされ、その後はオフラインで動きます。
- とても制限の厳しいネットワークでは直接接続に失敗することがあります。設定で自分の TURN サーバーを追加できます。画面共有にはデスクトップのブラウザが必要です。音声と映像はフルメッシュで流れるため、カメラが多いときは安定した回線が必要です。

## ウェブサイト

[kwy404.github.io/pixelotter](https://kwy404.github.io/pixelotter/ja/) のサイトは、写真ラボのライトテーブルをイメージしています。プリント、ルーペ、グリースペンシル、スライドシートを SVG で描き、ライトとダークのテーマ、英語、ポルトガル語、スペイン語、日本語のページを用意しました。土台のスタイルに [Monsoon](https://github.com/kwy404/monsoon)、動く部分に [Voodoo.js](https://github.com/kwy404/Voodoo.js)、アイコンに [glyphfox](https://github.com/kwy404/glyphfox) を使っています。フォント(Familjen Grotesk、Atkinson Hyperlegible Next、Sometype Mono、Permanent Marker、日本語用の Yomogi)はライセンスと一緒に `docs/fonts/` に置き、サイト自身から配信しています。デザインのメモは [site/DESIGN.md](../site/DESIGN.md) にあります。

## 開発

開発には Node 20.19 以降が必要です。

```bash
npm install
npm run serve        # http://localhost:8080/pixelotter/
npm test             # ユニットテスト
npm run lint
npm run check:rules
npm run test:e2e     # 2 つのヘッドレスブラウザでエディタを確認
npm run test:live    # 4 つのヘッドレスブラウザと疑似メディアでルームを確認
npm run build:site   # site/ からサイトのページ、404、sitemap、robots.txt を生成
npm run test:qa      # サイトのページを 8 つの幅、両方のテーマで確認
npm run check:art    # コミット済みの SVG イラストが scripts/art/ の描画コードと一致するか確認
```

`src/` には共有モジュールがあります。`npm run build:app` はそれを `docs/app/lib/` にコピーし、オフラインキャッシュの一覧を更新します。サイトのページは `site/`(テンプレート、イラスト、`site/i18n/` の翻訳)から生成されます。`npm run check:site` は、翻訳にキーが欠けているときやページが古いときに失敗します。`npm run fonts:site` はサイトのフォントを作り直します(fontTools 入りの Python が必要です)。`docs/` のサイトは静的で、GitHub Pages で動きます。

## ライセンス

[MIT](../LICENSE)、2026、Alexandre Kohler。作者は [Alexandre Kohler](https://github.com/kwy404) です。
