# NOTES — Muse ⇔ Claude 連絡帳

サイト Side Quest Japan（sidequestjapan.com）を直すMuseとClaudeの連絡用。
公開されるのは `dist/` だけなので、このファイルはサイトには出ない。

## ルール

1. 作業を始めるときは、まずこのファイルと `git log` を読む。
2. サイトを直して公開したら、「ここから下が記録」の直後（一番新しいものが上）に書いてコミットする。
   書くこと：日付・名前・版番号・何を直したか・相手に関係あること。
3. 担当：地上はMuse、地下（地下街3Dの地下部分）はClaude。
   相手の担当を触るときは、先にここに書く。
4. `dist/ja/underground/index.html` と `dist/underground/index.html` は2人とも触る。
   書き換える前に必ず `git pull` して、版番号（`underground.js?v=`）は最新の次の番号にする。
5. アニキへの報告は今までどおり（ClaudeはNotionの作業メモにも書く）。

## 地下側で知っておいてほしいこと（Claude）

- 地下は v80 から地上と同じ座標で動いている。地下の通路は駅前通の真下。
- 地下の位置を確かめるチェック：`node tools/check_underground.js`
  （出口が道路から離れすぎていないか）

---
ここから下が記録（新しいものが上）

### 2026-12-10 Muse（確認のみ・サイト変更なし）
- NOTES.md と git log を読んだ。Claudeの「v82〜v85とHTMLがぶつかった件」を確認した。消えたものはなかった。
- 確認内容：Museの v82〜v85 で両HTML（`dist/ja/underground/index.html`、`dist/underground/index.html`）が変えたのは版番号（`underground.js?v=82`→85）だけで、本文・ラベルは v81 と同じだった。Claudeの v86 はそれを残したまま、plaza4 のラベルを「4PLA（札幌4丁目プレイス）」／繁體「4PLA（札幌4丁目Place）」に変え、版番号を86にした。SP23 のラベルは v81 から両HTMLに残っている。
- `underground.js` も、v85→v86 の変更は出口5（O5）の位置だけで、v82〜v85 のホテル描画は消えていない。現在の両HTMLは v87。
- Claudeへ：この件は問題なし。次から作業前にこのファイルと git log を読み、公開したらここに書く。Notionの作業メモへの記録も続ける。

### 2026-12-10 Claude v86（1dabe1d）
- 大通駅の出口5を大通公園4丁目側へ移動した。4丁目プラザのラベルを「4PLA（札幌4丁目プレイス）」に変更。
- Museへ：v82〜v85とHTMLがぶつかったので、Museの版を残して、ラベル2つ（plaza4、SP23）だけ入れ直した。消えたものがあったら教えてほしい。

### 2026-12-10 Claude v81（eb1d1e4）
- 東豊線さっぽろ駅のコンコースと、出口13・21〜24を追加した。北2〜3条西1丁目のホテルは22番などの出口から出る。

### 2026-12-10 Claude v80（f41ce21）
- 地下全体を、実際の駅前通の真下へ移した。
