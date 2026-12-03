## Features
[English](##Features) | [日本語](##機能一覧日本語)

A single browser console script / bookmarklet that adds a Spotify-style
listening experience on top of soundsofdisneyland.com — no browser
extension, no build step, nothing installed. Paste it into DevTools
console (or run it as a bookmarklet) and it's live.

- **Picture-in-Picture mini player** — a small always-on-top window
  (Chrome/Edge 116+, via the Document Picture-in-Picture API) with full
  playback controls, seek bar, volume, shuffle, repeat, and a favorite
  button, so you can keep listening while browsing other tabs.
- **Fullscreen player** — a distraction-free, in-page fullscreen view with
  large cover art, responsive to both phone and desktop layouts.
- **3-state repeat** — off → repeat all → repeat one, everywhere (the
  site itself only supports off/all).
- **Favorites** — heart any track from the main controls, PiP, or
  fullscreen. Favorites live only in your browser (localStorage — nothing
  is sent anywhere) and show up as their own tile at the top of the album
  grid, with:
  - a detail view styled to match the site's own album pages
  - drag-and-drop reordering
  - Play / Shuffle / Add-all-to-queue for the whole favorites list
  - per-track Play / Add to queue / Remove
  - the track that is currently loaded is highlighted in the list
  - **Search** — a search box filters the favorites by track or album name
    (several words must all match). Play / Shuffle / Add then act on just
    the matches, which makes "play all my favorites from one album" a
    two-step action.
  - **Export / Import** — back up your favorites to a local JSON file and
    restore them later (or move them to another browser). Import merges
    into your current list and skips duplicates. Nothing is uploaded.
    Imports are checked before anything is changed: a file that isn't
    valid JSON, comes from another app, or isn't a favorites backup is
    rejected with a message; in a partly-wrong file the good entries are
    imported and the rest (invalid, unknown album, duplicates) are skipped
    and counted in the message. A successful import can be undone.
- **Sleep timer** — pause playback after 15/30/45/60 minutes, or at the
  end of the current track. Shows a live countdown and highlights the
  active choice. Minute-based timers fade the volume out over the last
  8 seconds, then pause and restore your volume (touching the volume
  during the fade cancels the timer). A minute before a minute-based timer
  ends, a toast with a **+15 min** button lets you extend it if you're
  still awake.
- **Resume** — remembers the last track you were listening to and where
  you were in it (one small record in your browser, not a history). When
  you run the script again, a toast offers "Resume", and a **Resume**
  button appears next to Random while that track isn't the one loaded.
  It plays the track and jumps back to the saved position. Nothing is
  uploaded.
- **Random track** — a "Random" button next to Play All / Shuffle All /
  Add All that clears the queue and plays one random track from the
  entire library.
- **Toast notifications** — a small on-screen confirmation whenever a
  favorite is added/removed, a sleep timer is set, or tracks are added to
  the queue (whether through this script or the site's own buttons).
  Removing a favorite and importing favorites show an **Undo** button for
  a few seconds.
- **Volume HUD** — a brief on-screen readout when changing volume with
  the keyboard.
- **Keyboard shortcuts** — Space (play/pause), Left/Right (±5s seek),
  Up/Down (±5% volume), **F** (favorite / unfavorite the current track),
  **M** (mute), **N** (next track), **P** (previous track), and the number
  keys **0–9** (jump to 0%–90% of the current track). They work on
  the main page, in fullscreen and in the PiP window, are ignored while
  Ctrl/Cmd/Alt is held (so browser shortcuts like Ctrl+F still work), and
  are automatically disabled while typing anywhere on the page.
- **Lock-screen / OS media controls** (MediaSession API) — see the track
  title, artist, album, and cover art, and use play/pause/skip/seek from
  your phone's lock screen or a laptop's media keys.
- **Tab title & favicon** — shows the currently playing track's title and
  cover art in the browser tab while something is actually playing, and
  reverts to the site's own name/icon the moment playback stops — so
  bookmarking the page always saves it under its real name.
- **Cleaner native controls** — the site's own play/skip/shuffle/repeat/
  volume buttons get consistent, evenly-spaced hover feedback (fixing
  some off-center hover animations in the original site), and the native
  volume flyout no longer gets clipped on narrow layouts.

---

## 機能一覧（日本語）

soundsofdisneyland.com に Spotify 風のリスニング体験を追加する単一のスクリプト／ブックマークレットです。専用のブラウザ拡張機能もビルド作業もインストールも不要で、開発者ツールのコンソールに貼り付ける（またはブックマークレットとして実行する）だけですぐに動作します。

- **ピクチャーインピクチャー（PiP）ミニプレイヤー** — 常に最前面に表示される小さなウィンドウ（Document Picture-in-Picture API を使用した Chrome / Edge 116 以降に対応）。再生コントロール、シークバー、音量、シャッフル、リピート、お気に入りボタンを備えており、他のタブでブラウジングしながら音楽を操作できます。
- **全画面プレイヤー** — 大きなジャケット画像を表示する、集中して聴くためのページ内全画面ビュー。スマートフォンとデスクトップの両方の画面サイズに最適化されています。
- **3段階のリピート切り替え** — 「オフ → 全曲リピート → 1曲リピート」をすべての画面（メイン・PiP・全画面）で切り替えられます（※元のサイトはオフと全曲リピートのみ対応）。
- **お気に入り機能** — メイン画面、PiP、全画面のどこからでもハートボタンで曲をお気に入り登録できます。データはブラウザ内（localStorage）にのみ保存され、外部へ送信されることは一切ありません。アルバム一覧の最上部に専用タイルとして追加され、以下の機能を備えています：
  - サイト本来のアルバムページに馴染むデザインの詳細ビュー
  - ドラッグ＆ドロップによる曲順の並び替え
  - お気に入りリスト全体の「再生（Play）」「シャッフル（Shuffle）」「キューにすべて追加（Add）」
  - 曲ごとの「再生」「キューに追加」「お気に入りから削除」
  - 現在読み込まれている曲のリスト内ハイライト表示
  - **検索（Search）** — 曲名やアルバム名でお気に入りを絞り込めます（スペース区切りで複数ワードのAND検索に対応）。検索中は「Play / Shuffle / Add」がヒットした曲だけを対象にするため、「特定のアルバムのお気に入り曲だけをすべて再生する」といった操作も2ステップで行えます。
  - **エクスポート／インポート（Export / Import）** — お気に入りをローカルの JSON ファイルとしてバックアップし、後から復元したり別のブラウザへ移行したりできます。インポート時は現在のリストと統合され、重複は自動的にスキップされます（外部へのアップロードは一切行われません）。変更が適用される前にファイルの事前チェックが行われ、不正な JSON や別アプリのファイル、バックアップ以外のファイルはエラーメッセージとともに拒否されます。一部に不正なデータが含まれる場合は、正常な項目のみを取り込み、スキップされた件数（形式不正・存在しないアルバム・重複）を通知します。インポート直後は「元に戻す（Undo）」も可能です。
- **スリープタイマー** — 15分／30分／45分／60分後、または「現在の曲の終了時」に再生を一時停止します。残り時間のカウントダウン表示や選択中の項目のハイライトに対応しています。時間指定タイマーの場合は、終了前の8秒間で音量を徐々にフェードアウトさせてから一時停止し、元の音量に戻します（フェードアウト中に自分で音量を操作するとタイマーはキャンセルされます）。また、終了1分前に **「+15 min」** ボタン付きの通知が表示されるため、まだ起きている場合はワンクリックで延長できます。
- **レジューム（続きから再生）** — 最後に聴いていた曲と再生位置を記憶します（履歴ではなく、ブラウザ内の小さな1件のデータとして上書き保存されます）。次回スクリプトを起動した際に通知で「Resume」が提案されるほか、その曲がまだ読み込まれていない間は「Random」ボタンの横に **Resume** ボタンが表示されます。クリックするとその曲を再生し、保存されていた位置まで自動でスキップします。外部への送信はありません。
- **ランダム再生（Random）** — 「Play All / Shuffle All / Add All」の並びに追加されるボタンです。現在のキューをクリアし、全ライブラリの中からランダムに1曲を選んで再生します。
- **トースト通知** — お気に入りの追加・削除、スリープタイマーの設定、キューへの曲追加（本スクリプト経由・サイト本来のボタン経由のどちらでも）を行った際に、画面下部に小さな確認メッセージを表示します。お気に入りの削除やインポート直後には、数秒間 **「Undo（元に戻す）」** ボタンが表示されます。
- **音量 HUD** — キーボード操作で音量を変更した際に、現在の音量パーセンテージを画面上に一時表示します。
- **キーボードショートカット** — スペースキー（再生／一時停止）、左右矢印（±5秒シーク）、上下矢印（±5%音量調整）、**F**（現在の曲のお気に入り登録／解除）、**M**（ミュート）、**N**（次の曲）、**P**（前の曲）、数字キー **0〜9**（曲の 0%〜90% の位置へジャンプ）。メインページ・全画面・PiPウィンドウのすべてで機能し、Ctrl / Cmd / Alt キーを押しながらの操作（Ctrl+F などのブラウザ標準ショートカット）は無視され、ページ内の入力欄で文字を打っている間も自動的に無効になります。
- **ロック画面／OS メディアコントロール連携**（MediaSession API） — 曲名、アーティスト名、アルバム名、ジャケット画像をOS側に連携し、スマートフォンのロック画面やノートPCのメディアキーから再生・一時停止・スキップ・シーク操作を行えます。
- **タブのタイトルとファビコンの動的変更** — 実際に音楽を再生している間だけ、ブラウザのタブに再生中の曲名とジャケット画像を表示し、停止した瞬間にサイト本来のタイトルとアイコンに戻します（ページをブックマークする際に、常に正しいサイト名で保存できるようにするため）。
- **純正コントロールの表示改善** — サイト本来の再生・スキップ・シャッフル・リピート・音量ボタンのホバーアニメーションと間隔を均一に整え（元サイトの一部のボタンで中心がずれて拡大される挙動を修正）、狭い画面レイアウトでも音量スライダーが画面端で見切れないように改善しています。
