# Side Quest Japan

sidequestjapan.com の全ファイル。`dist/` が公開フォルダ、`functions/` はプロジェクト直下（静的フォルダの外）に置くこと。main へ push すると GitHub Actions が Cloudflare Pages（sidequestjapan）へ公開する。

必要な Secrets: `CLOUDFLARE_API_TOKEN`（Cloudflare Pages 編集）、`CLOUDFLARE_ACCOUNT_ID`。

公開はリポジトリ経由。直接アップロードはしない。
