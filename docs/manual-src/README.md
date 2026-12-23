# 使い方マニュアル（docs/manual.pdf）の作り方

A4 1枚のマニュアルを、アプリの画面を撮り直して作ります。
文章は `build.py` の中の HTML に書いてあるので、内容を変えるときはそこを直します。

## 必要なもの（最初に1回だけ）

```powershell
npm install -D playwright      # または npm install -g playwright
npx playwright install chromium
pip install pillow
```

## 作る手順

リポジトリのいちばん上のフォルダで実行します。

```powershell
npm run build
npx vite preview --port 4175       # 別のウィンドウで動かしたままにする
node docs/manual-src/shoot.cjs     # 画面の画像を撮る（img/ にできる）
python docs/manual-src/crop.py     # 使う部分を切り出す
python docs/manual-src/build.py    # manual.html を作る
node docs/manual-src/pdf.cjs       # docs/manual.pdf に書き出す
```

- `pdf.cjs` が「1枚に収まっていません」と出したら、`build.py` の文章を短くしてください。
- 画像にふきだし（名札）の位置がずれたときは、`build.py` の `.tag` の `left` / `top`（%）を直します。
- `img/`・`fonts/`・`manual.html` は作るたびにできるので、Git には入れません。
