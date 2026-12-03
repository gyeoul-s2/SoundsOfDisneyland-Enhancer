# Sounds of Disneyland Enhancer
[English](#Sounds-of-Disneyland-Enhancer) | [日本語](#Sounds-of-Disneyland-Enhancer（日本語）)

Picture-in-Picture and fullscreen players, favorites, a sleep timer and more
for [soundsofdisneyland.com](https://www.soundsofdisneyland.com) — a single
script, no browser extension of its own, nothing to build.

> **Unofficial fan project.** Not affiliated with, endorsed by, or connected
> to The Walt Disney Company, the Disneyland Resort, or the author of
> soundsofdisneyland.com. The script contains no audio or images and downloads
> nothing from the site: it only adds controls around the page you already
> opened. Disney and Disneyland are trademarks of their respective owners.
> Please respect the site's own terms of use.

See **[FEATURES.md](FEATURES.md)** for everything it adds.

## Requirements

- A desktop browser. Developed and tested mainly in Chrome.
- The **Picture-in-Picture** window needs Chrome or Edge 116+ (it uses the
  Document Picture-in-Picture API). Other features don't depend on it; in
  other browsers the PiP button simply shows a message.

## Install — choose one

### A. Tampermonkey (runs automatically on every visit)

1. Install [Tampermonkey](https://www.tampermonkey.net/) for your browser.
   On recent versions of Chrome, also enable **Allow User Scripts** (or
   Developer mode) for Tampermonkey on `chrome://extensions` — Tampermonkey
   shows a notice if this is needed.
2. Tampermonkey icon → **Create a new script**.
3. Delete the template, paste the **entire** contents of `sounds-of-disneyland-enhancer.js`
   (including the `==UserScript==` header at the top), and save (Ctrl/Cmd+S).
4. Open soundsofdisneyland.com. If nothing appears, reload the page once.

### B. Bookmarklet (one click per visit, no extension)

Create a new bookmark, give it any name, and paste this as its URL:

```
javascript:(async()=>{try{const r=await fetch('https://raw.githubusercontent.com/gyeoul-s2/SoundsOfDisneyland-Enhancer/refs/heads/main/sounds-of-disneyland-enhancer.js',{cache:'no-store'});if(!r.ok)throw new Error(r.status);(0,eval)(await r.text())}catch(e){alert('Enhancer failed to load: '+e.message)}})()
```

Open soundsofdisneyland.com, then click the bookmark. Notes:

- The bookmark runs whatever code the URL serves, every time. Only use a URL
  you trust. To freeze a version, use a URL that contains a commit hash
  instead of a branch name.
- Some browsers (notably mobile ones) block or hide `javascript:` bookmarks
  typed into the address bar; save it as a bookmark and open it from the
  bookmarks list.
- If it shows an error or does nothing, use option A or C.

### C. Browser console (nothing to install, once per page load)

1. Open soundsofdisneyland.com.
2. Open the developer tools console: **F12**, or **Ctrl+Shift+J**
   (Windows/Linux), **Cmd+Option+J** (macOS).
3. Paste the **entire** contents of `sounds-of-disneyland-enhancer.js` and press Enter. (Chrome may
   first ask you to type `allow pasting` and press Enter — that is a built-in
   safety prompt.)

Running it again is safe: it removes its previous copy before starting.

## Using it

New buttons appear in the site's own control bar (Picture-in-Picture,
fullscreen, sleep timer, favorite heart). Favorites show up as a tile at the
top of the album grid, and **Random** / **Resume** buttons appear next to
Play All / Shuffle All / Add All. Keyboard shortcuts are listed in
[FEATURES.md](FEATURES.md).

To switch it off, reload the page (console or bookmarklet), disable the script
in Tampermonkey, or run `window.__sodPip.destroy()` in the console.

## Privacy

- Everything stays in your browser. The script makes **no network requests**
  of its own and has no analytics.
- It stores two small records in your browser's `localStorage` for
  soundsofdisneyland.com: `sodPipFavs` (your favorites: track and album names)
  and `sodPipLast` (the last track and position, for Resume). Clearing the
  site's data removes them.
- Exporting favorites saves a JSON file to your own computer; nothing is
  uploaded.

## Troubleshooting

- **Nothing appears** — wait for the site's loading screen to finish and
  reload once. In the console, check for red errors.
- **The PiP button does nothing** — you need Chrome/Edge 116 or newer.
- **Tampermonkey doesn't run it** — enable user scripts for the extension
  (see option A) and check the script is turned on.
- **Something looks wrong after the site changes** — this script depends on
  the site's current page structure and may need an update.

## License

[MIT](LICENSE) © gyeoul-s2. The license covers this script and its
documentation only, not soundsofdisneyland.com or any of its content.


---

# Sounds of Disneyland Enhancer（日本語）

[soundsofdisneyland.com](https://www.soundsofdisneyland.com) にピクチャーインピクチャー（PiP）や全画面プレイヤー、お気に入り機能、スリープタイマーなどを追加するスクリプトです。ビルド不要で、専用のブラウザ拡張機能も必要ありません。

> **非公式ファンプロジェクトです。** ウォルト・ディズニー・カンパニー（The Walt Disney Company）、ディズニーランド・リゾート、および soundsofdisneyland.com の制作者とは一切関係なく、提携・公認されたものではありません。本スクリプトには音声や画像データは一切含まれておらず、サイトからデータをダウンロードすることもありません。すでに開いているページ上に操作用コントロールを追加するのみです。Disney および Disneyland は各所有者の商標です。サイトの利用規約を尊重してご利用ください。

追加されるすべての機能については **[FEATURES.md](FEATURES.md)** をご覧ください。

## 動作環境

- デスクトップ版ブラウザ（主に Chrome で開発・動作確認を行っています）。
- **ピクチャーインピクチャー（PiP）** ウィンドウを使用するには、Chrome または Edge 116 以降が必要です（Document Picture-in-Picture API を使用しています）。その他の機能はこれに依存しないため、非対応ブラウザでは PiP ボタンを押した際に案内メッセージが表示されます。

## インストール方法（いずれか1つを選択）

### A. Tampermonkey（サイトを開くたびに自動で実行）

1. お使いのブラウザに [Tampermonkey](https://www.tampermonkey.net/) をインストールします。
   最新バージョンの Chrome では、`chrome://extensions` から Tampermonkey の詳細を開き、**「ユーザースクリプトを許可する」**（またはデベロッパーモード）を有効にする必要があります（必要な場合は Tampermonkey 側に案内が表示されます）。
2. Tampermonkey のアイコンをクリックし、**「新規スクリプトを作成」** を選択します。
3. 元から書かれているテンプレートをすべて削除し、`sounds-of-disneyland-enhancer.js` の中身を**すべて**（先頭の `==UserScript==` ヘッダーを含む）貼り付けて保存（Ctrl+S / Cmd+S）します。
4. soundsofdisneyland.com を開きます。何も表示されない場合は、ページを1回再読み込みしてください。

### B. ブックマークレット（拡張機能不要・アクセスごとに1クリックで実行）

新しいブックマークを作成し、好きな名前をつけて、URL欄に以下のコードを貼り付けます：

```
javascript:(async()=>{try{const r=await fetch('https://raw.githubusercontent.com/gyeoul-s2/SoundsOfDisneyland-Enhancer/refs/heads/main/sounds-of-disneyland-enhancer.js',{cache:'no-store'});if(!r.ok)throw new Error(r.status);(0,eval)(await r.text())}catch(e){alert('Enhancer failed to load: '+e.message)}})()
```

soundsofdisneyland.com を開いた状態で、作成したブックマークをクリックしてください。

**注意点：**
- このブックマークは、実行するたびに指定されたURLから最新のコードを取得して実行します。信頼できるURLのみを使用してください。特定のバージョンに固定したい場合は、ブランチ名の代わりにコミットハッシュを含むURLを使用してください。
- 一部のブラウザ（特にモバイル版）では、アドレスバーに直接入力された `javascript:` URLがブロックされたり非表示になったりします。必ずブックマークとして保存し、ブックマーク一覧から開いてください。
- エラーが表示されたり何も起きなかったりする場合は、方法 A または C をお試しください。

### C. ブラウザのコンソール（インストール不要・ページを開くたびに1回実行）

1. soundsofdisneyland.com を開きます。
2. 開発者ツールのコンソールを開きます：**F12** キー、または **Ctrl+Shift+J**（Windows/Linux）、**Cmd+Option+J**（macOS）。
3. `sounds-of-disneyland-enhancer.js` の中身を**すべて**貼り付けて Enter を押します。（Chrome では初回に貼り付け防止の警告が出るため、指示に従って `allow pasting` と入力して Enter を押してから再度貼り付けてください。）

※すでに起動している状態で再度実行しても、古いインスタンスを自動的に破棄してから再起動するため安全です。

## 使い方

サイト本来のコントロールバーに新しいボタン（ピクチャーインピクチャー、全画面表示、スリープタイマー、お気に入り登録のハート）が追加されます。また、アルバム一覧の最上部に「お気に入り」タイルが表示され、「Play All / Shuffle All / Add All」の並びに **Random** と **Resume** ボタンが追加されます。キーボードショートカットの一覧は [FEATURES.md](FEATURES.md) を参照してください。

機能をオフにしたい場合は、ページを再読み込みする（コンソール／ブックマークレットの場合）か、Tampermonkey でスクリプトを無効にするか、コンソールで `window.__sodPip.destroy()` を実行してください。

## プライバシー

- すべての処理はお使いのブラウザ内で完結します。本スクリプトが外部へ**ネットワーク通信を行うことは一切なく**、アクセス解析（アナリティクス）も含まれていません。
- ブラウザの `localStorage`（soundsofdisneyland.com の領域）に2つの小さなデータのみを保存します：`sodPipFavs`（お気に入り登録した曲名とアルバム名）と `sodPipLast`（レジューム機能用の最後に再生した曲と再生位置）。ブラウザのサイトデータを消去するとこれらも削除されます。
- お気に入りのエクスポート機能は、お使いのPCにJSONファイルを保存するものであり、外部サーバーへアップロードされることはありません。

## トラブルシューティング

- **何も表示されない** — サイト自体の読み込み画面が終わるのを待ってから、ページを1回再読み込みしてください。それでも表示されない場合は、コンソールに赤いエラーが出ていないか確認してください。
- **PiP ボタンを押しても何も起きない** — Chrome または Edge のバージョン 116 以降が必要です。
- **Tampermonkey で動作しない** — 拡張機能の設定で「ユーザースクリプトを許可する」がオンになっているか（方法 A 参照）、およびスクリプト自体が有効になっているか確認してください。
- **サイトの仕様変更後に表示や動作がおかしくなった** — 本スクリプトは現在のサイト構造に依存しているため、サイト側の更新に合わせてスクリプトのアップデートが必要になる場合があります。

## ライセンス

[MIT](LICENSE) © gyeoul-s2. このライセンスは本スクリプトおよびドキュメントにのみ適用され、soundsofdisneyland.com やそのコンテンツには適用されません。
