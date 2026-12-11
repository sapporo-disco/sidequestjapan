---
version: alpha
name: Side Quest Japan
description: 北海道特化の地図サイト。地図が主役。夜の系統（トップ・地下街3D・下メニュー）と紙の系統（共通マップ・回顧・保存）の2系統を持つ。
colors:
  night:
    bg: "#0b1220"
    nav: "#0a111d"
    sheet: "#0d1626"
    card: "#121e33"
    map-fallback: "#141c30"
    line: "#263650"
    text: "#f4f1e8"
    text-sub: "#b8c6d8"
    text-faint: "#9fb0c3"
    gold: "#e8c87a"
    gold-deep: "#c9a86a"
    pr: "#7fd1c0"
  paper:
    bg: "#efe9df"
    bg2: "#e6dcc8"
    card: "#f8f3e8"
    ink: "#24211d"
    ink2: "#5a5348"
    line: "#c9bda3"
    line-strong: "#a08c66"
    red: "#9a3b25"
    red-ink: "#8a341f"
    brass: "#b08a4e"
    brass-ink: "#7d5f30"
    teal: "#14685e"
  paper-dark:
    bg: "#211d17"
    bg2: "#2a251c"
    card: "#282219"
    ink: "#efe9df"
    ink2: "#b3a893"
    line: "#4a4132"
    line-strong: "#6e604a"
    red: "#cf7355"
    brass-ink: "#c9a15f"
typography:
  sans:
    fontFamily: '"Hiragino Kaku Gothic ProN", "Noto Sans JP", "Noto Sans TC", "Noto Sans KR", sans-serif'
  serif:
    fontFamily: '"Noto Serif JP", "Noto Serif TC", "Songti TC", serif'
  latin:
    fontFamily: '"Cormorant Garamond", "Noto Serif TC", serif'
  logo:
    fontSize: 14px
    fontWeight: 700
    letterSpacing: 0.13em
    lineHeight: 1.25
  body:
    fontSize: 16px
    lineHeight: 1.65
  card:
    fontSize: 14px
    lineHeight: 1.5
  small:
    fontSize: 12px
    lineHeight: 1.45
  nav-label:
    fontSize: 11px
    lineHeight: 1.4
rounded:
  sm: 6px
  md: 12px
  tag: 13px
  card: 14px
  sheet: 16px
  pill: 999px
spacing:
  xs: 4px
  sm: 8px
  md: 12px
  lg: 16px
  nav-height: 64px
  page-max: 430px
motion:
  sheet:
    duration: 320ms
    timingFunction: ease
  sheet-fast:
    duration: 280ms
    timingFunction: ease
components:
  bottomnav:
    backgroundColor: "{colors.night.nav}"
    textColor: "{colors.night.text-sub}"
    rounded: "{rounded.md}"
  bottomnav-active:
    backgroundColor: "{colors.night.gold}"
    textColor: "{colors.night.bg}"
  mapsheet:
    backgroundColor: "{colors.night.sheet}"
    textColor: "{colors.night.text}"
  mapsheet-item:
    backgroundColor: "{colors.night.card}"
    rounded: "{rounded.card}"
  weather-tag:
    backgroundColor: "rgba(10,17,29,.82)"
    rounded: "{rounded.tag}"
  pr-tag:
    backgroundColor: "rgba(10,17,29,.85)"
    rounded: "{rounded.tag}"
  paper-card:
    backgroundColor: "{colors.paper.card}"
    textColor: "{colors.paper.ink}"
---

# Side Quest Japan — DESIGN.md

MuseとClaudeが作業前に読む「見た目の決まり」。お客さんには見せない（`dist/` の外）。
値は2026-12-11（v137時点）の実物から実測した。新しい値を足すときは、実物に合わせてこのファイルも直す。

## Overview

北海道特化の地図サイト。**地図が主役**で、説明・札・ボタンは地図の補助。
スマホで見る人が中心。トップは「今の札幌」を1画面で見せ、各マップは探して・保存して・現地で使う道具。

見た目は2系統ある。無理に統一しない。

1. **夜の系統**：トップ、地下街3D、下メニュー、マップ一覧シート。夜の札幌の紺と金。
2. **紙の系統**：共通マップ（スリフト／宿／温泉／聖地）、回顧写真、保存リスト。生成りの紙と茶、明朝の見出し。

下メニューだけは全ページ共通で夜の系統にする（どのマップへ飛んでも同じ場所に同じ物がある、が約束）。

## Colors

### 夜の系統

- 地 `#0b1220`、下メニュー `#0a111d`、シート `#0d1626`、シート内の項目 `#121e33`、罫 `#263650`。
- 文字は生成り `#f4f1e8`、補助は `#b8c6d8`、薄い補助は `#9fb0c3`。
- 金は2つだけ：明るい金 `#e8c87a`（選択中・強調）と深い金 `#c9a86a`（見出し・ロゴの小文字）。
- PR札の印だけミント `#7fd1c0`。広告であることが一目で分かる色として固定する。
- 地図が読めない時の地は `#141c30`。
- 札の地は半透明の紺 `rgba(10,17,29,.82〜.85)`＋ぼかし4px。地図の上に置く物はこの形。

### 紙の系統

- 紙 `#efe9df`、濃い紙 `#e6dcc8`、カード `#f8f3e8`。
- 墨 `#24211d`、薄墨 `#5a5348`、罫 `#c9bda3`、強い罫 `#a08c66`。
- 朱 `#9a3b25`（ピン・強調）、真鍮 `#b08a4e`、深緑 `#14685e`。
- ダーク表示は紙 `#211d17`・カード `#282219`・文字 `#efe9df`・朱 `#cf7355` に置き換える（共通マップの既存値）。
- チェーン別の色（セカンドストリート等のピン色）は各マップの既存値をそのまま使う。新しい色を勝手に足さない。

## Typography

- 夜の系統と下メニューはゴシック：`"Hiragino Kaku Gothic ProN","Noto Sans JP","Noto Sans TC","Noto Sans KR",sans-serif`。
- 紙の系統の見出しは明朝：`"Noto Serif JP","Noto Serif TC","Songti TC",serif`。英字の飾りは `"Cormorant Garamond"`。
- 本文は16px・行間1.65（共通マップ）。カードや一覧は14px前後。
- 札の中は12px、補助は10px、出典は8.5pxまで。出典以外で10px未満を使わない。
- 下メニューの文字は11px。ロゴは14px・字間0.13em、小文字は9px・字間0.28em・深い金。
- 言語は繁中・日本語・英語・韓国語。どの言語でも崩れない字送りにする（韓国語の地下街は英語版へ、保存は繁中版へ、という現行の接続を守る）。

## Layout

- **トップはスクロールなしの1画面**（100dvh）。3D地図が画面いっぱいで、下メニューの上で止まる。横幅は最大430pxで中央寄せ。
- **下メニューは全マップ共通**：地下街3D／探す／マップ／保存の4つ。高さは64px＋safe-area（`--sqj-navh: calc(64px + env(safe-area-inset-bottom))`）。どのマップへ飛んでも消えない。
- 地図と下部パネル（シート・詳細・トースト・findパネル）は、必ずメニューの上で止める。メニューで隠れる場所に操作物を置かない。
- トップ埋め込み3D（`?embed=top`）ではメニューもシートも出さない（二重表示禁止）。場所も取らない。
- マップ一覧シートはメニューの上に開く。高さは最大62dvh、項目は14px・余白11px 14px・角丸14px。
- 余白の基本は4・8・12・16px。札は画面の端から10〜12px。
- safe-areaを守る。下メニューとシートの下余白に `env(safe-area-inset-bottom)` を含める。

## Elevation & Depth

- 夜の系統は影より罫と地の明暗で分ける。シートは上罫1px `#263650`、メニューは不透明（裏の文字を透けさせない）。
- 地図の上の札だけ、半透明＋ぼかしで浮かせる。
- 紙の系統の影は弱く：`0 1px 3px rgba(36,33,29,.08)`。下から出るシートは `0 -4px 18px rgba(60,45,20,.18)`。
- 選択中の下メニュー項目は金の地に紺の文字。影ではなく色で示す。

## Shapes

- 角丸は札13px、項目14px、ボタン類12px、小さい印6px、シート上部16px、丸いボタンは999px。
- 紙の系統のカードは角丸を小さく（3〜12px）し、紙と罫の質感を残す。夜の系統の丸みを持ち込まない。
- ピンは丸。選択中は朱の輪（`rgba(154,59,37,.16)`）で示す。

## Motion & Micro-interaction

- シートの開閉は transform で0.32秒 ease（共通マップの下シートは0.28秒）。それ以外の派手な動きを足さない。
- 地図の動き（寄る・飛ぶ）は操作の結果としてだけ動かす。待たせる演出を入れない。
- **オープニング動画は3秒まで**。日本から札幌へ寄り、タップで飛ばせる形にする。絵は実在の3Dの実描画で、AI生成の嘘の街にしない。

## Components

- **下メニュー**（`.sqj-bottomnav`）：地 `#0a111d`、上罫 `#263650`、4等分、文字11px `#b8c6d8`、選択中は金 `#e8c87a` の地に `#0b1220` の文字。現在地（地下街3D／マップ／保存）を必ず光らせる。
- **マップ一覧シート**（`.sqj-mapsheet`）：地 `#0d1626`、見出し13px・字間0.2em・深い金、項目は `#121e33` の地に罫 `#263650`・角丸14px・14px。
- **天気の札**：地図左上、最大幅64%、12px、気温は16px太字。**出典（気象庁）を8.5pxで必ず付ける**。
- **PRの札**：地図左下、12px太字。**左にPR印**（ミント地・10px・角丸6px）を必ず付ける。
- **イベントの印**：実際の場所に置き、タップで時間と場所。期間外は消える（日付判定）。
- **共通マップのカード／シート**：紙の地、明朝の見出し、朱と真鍮の強調。詳細は下シートで、メニューの上で止める。
- **地下街3DのHUD・パネル**：半透明の地に生成りの文字、丸いボタンは999px。単体表示では下メニューの上に置く。

## Do's and Don'ts

### Do

- 地図を主役にする。札（天気・PR・イベント）は小さく、地図を邪魔しない。
- 天気には出典、PRにはPR印を付ける。
- 下メニューは全マップで同じ場所・同じ見た目・同じ文言にする。
- 文字はスマホで読める大きさにし、押せる場所は指で押せる大きさ（目安48px）にする。
- 納品前にスマホ幅390pxで撮影して目視し、`node tools/check_ground.js` が0件であることを確認する。実機（アニキのiPhone）の見え方が最終確認。

### Don't

- **同じ行き先の入口を1画面に2つ置かない**（実例：トップの「3Dを開く」は下メニューの「地下街3D」と重複したためv137で削除）。
- **絵文字をアイコンとして使わない**（安っぽくなる）。アイコンは自前のインラインSVG線画（線は `currentColor`・太さ1.8前後・下メニューは21px）に揃える（v138で下メニュー・地下街HUD・天気札を置き換え済み）。
- 広告を3D上・初画面に出さない。PR札は既存の小さい札の形まで。
- 地図に本人の個人的なメモ・体験談を入れない。確認済みの業務情報だけを載せる。
- 推測で色・寸法・位置を作らない。実物と公式情報で確かめてから置く。
- 夜の系統と紙の系統を混ぜない。新しいページは、どちらか一方の系統で作る。
