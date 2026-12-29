# 使い方マニュアル (A4 1枚) の HTML を作る。手順は README.md を参照
import json, subprocess
from pathlib import Path
HERE = Path(__file__).resolve().parent
# 文字の太さ「ふつう」用のフォント (太字はアプリと同じ public/fonts のもの)。なければ取ってくる
FONT = HERE / 'fonts' / 'MPLUSRounded1c-Medium.ttf'
if not FONT.exists():
    import urllib.request
    FONT.parent.mkdir(exist_ok=True)
    urllib.request.urlretrieve('https://raw.githubusercontent.com/google/fonts/main/ofl/mplusrounded1c/MPLUSRounded1c-Medium.ttf', FONT)
# アプリと同じアイコン (src/icons.js) を使う
I = json.loads(subprocess.check_output(['node', str(HERE / 'icons.mjs')], text=True))

def sv(k, cls=''):
    return f'<span class="sv {cls}">{I[k]}</span>'

def tool(k, label):
    return f'<span class="tool">{I[k]}<i>{label}</i></span>'

RING = '<span class="sv strap"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="7" fill="none" stroke="currentColor" stroke-width="4"/></svg></span>'

html = f'''<!doctype html>
<html lang="ja">
<head>
<meta charset="utf-8">
<title>かたちづくり つかいかた</title>
<style>
  @font-face {{ font-family: "MR"; src: url("fonts/MPLUSRounded1c-Medium.ttf"); font-weight: 400; }}
  @font-face {{ font-family: "MR"; src: url("../../public/fonts/MPLUSRounded1c-Bold.ttf"); font-weight: 700; }}
  @page {{ size: A4; margin: 8mm; }}
  * {{ box-sizing: border-box; }}
  html, body {{ margin: 0; }}
  body {{
    font-family: "MR", sans-serif; color: #22303c; font-size: 9.4pt; line-height: 1.36;
    width: 194mm; height: 281mm; overflow: hidden;
    -webkit-print-color-adjust: exact; print-color-adjust: exact;
  }}
  header {{ display: flex; align-items: baseline; gap: 4mm; border-bottom: 1.2mm solid #1565c0; padding-bottom: 1.5mm; margin-bottom: 3mm; }}
  h1 {{ white-space: nowrap; font-size: 20pt; margin: 0; color: #1565c0; letter-spacing: .04em; }}
  header p {{ margin: 0; font-size: 9.5pt; color: #546e7a; }}
  .top {{ display: flex; gap: 3mm; margin-bottom: 3mm; align-items: flex-start; }}
  .screen {{ position: relative; width: 128mm; flex: none; }}
  .screen img {{ width: 100%; display: block; border: .4mm solid #cfd8dc; border-radius: 2mm; }}
  .tag {{
    position: absolute; display: flex; align-items: center; gap: 1mm;
    background: #fff; border: .5mm solid #1565c0; border-radius: 3mm;
    padding: .3mm 1.8mm; font-weight: 700; font-size: 7.6pt; white-space: nowrap;
    box-shadow: 0 .5mm 1.2mm rgba(0,0,0,.18);
  }}
  .n {{ display: inline-flex; align-items: center; justify-content: center; width: 6.5mm; height: 6.5mm; border-radius: 50%; background: #1565c0; color: #fff; font-size: 11pt; font-weight: 700; flex: none; }}
  .grid {{ display: grid; grid-template-columns: 1fr 1fr; gap: 2.2mm 4mm; }}
  .card {{ border: .4mm solid #cfd8dc; border-radius: 2.5mm; padding: 2mm 2.6mm; background: #fff; break-inside: avoid; }}
  .card h2 {{ display: flex; align-items: center; gap: 1.6mm; font-size: 11.5pt; margin: 0 0 1.2mm; color: #0d47a1; }}
  .card p {{ margin: .6mm 0; }}
  .card ul {{ margin: .6mm 0; padding-left: 4.5mm; }}
  .card li {{ margin: .4mm 0; }}
  .sv {{ display: inline-flex; width: 6.2mm; height: 6.2mm; background: #eef3f8; border-radius: 1.2mm; color: #1565c0; align-items: center; justify-content: center; vertical-align: middle; flex: none; }}
  .sv svg {{ width: 4.4mm; height: 4.4mm; }}
  .sv.s {{ width: 5.2mm; height: 5.2mm; }}
  .sv.red {{ color: #c62828; }}
  .sv.primary {{ background: #1565c0; color: #fff; }}
  .sv.strap {{ background: #fff; border: .3mm solid #cfd8dc; color: #455a64; }}
  .tool {{ display: inline-flex; flex-direction: column; align-items: center; justify-content: center; width: 8.4mm; height: 8.4mm; border-radius: 50%; background: #1565c0; color: #fff; vertical-align: middle; flex: none; }}
  .tool svg {{ width: 3.8mm; height: 3.8mm; }}
  .tool i {{ font-style: normal; font-size: 5pt; font-weight: 700; line-height: 1; }}
  .row {{ display: flex; align-items: center; gap: 2mm; }}
  .key {{ display: inline-block; border: .35mm solid #90a4ae; border-bottom-width: .7mm; border-radius: 1mm; padding: 0 1.2mm; font-size: 8.5pt; background: #f5f7f9; line-height: 1.35; }}
  b.em {{ color: #d84315; }}
  .handles {{ display: flex; gap: 2.5mm; align-items: center; }}
  .handles img {{ width: 31mm; border-radius: 1.5mm; border: .3mm solid #cfd8dc; }}
  .legend {{ flex: 1; }}
  .legend div {{ display: block; margin: 1.2mm 0; }}
  .legend b {{ white-space: nowrap; }}
  .legend .hdl {{ display: inline-block; vertical-align: -0.8mm; margin-right: 1mm; }}
  .hdl {{ width: 4.2mm; height: 4.2mm; border: .7mm solid #1565c0; background: #fff; flex: none; }}
  .hdl.tri {{ border: none; width: 0; height: 0; border-left: 2.4mm solid transparent; border-right: 2.4mm solid transparent; border-bottom: 4.2mm solid #1565c0; }}
  .hdl.pie {{ border-radius: 50%; background: conic-gradient(#1565c0 0 30%, #fff 0); }}
  .final {{ flex: 1; display: flex; flex-direction: column; gap: 1.5mm; border: .7mm solid #1565c0; background: #e3f2fd; }}
  .final h2 {{ font-size: 10.5pt; white-space: nowrap; letter-spacing: -.02em; }}
  .final img.dlg {{ width: 40mm; align-self: center; border-radius: 2mm; border: .3mm solid #90a4ae; }}
  .final ol {{ margin: 0; padding-left: 4.5mm; font-size: 9pt; }}
  .final li {{ margin: .8mm 0; }}
  .dot {{ width: 4.4mm; height: 4.4mm; border-radius: 50%; display: inline-block; vertical-align: middle; }}
  .tools {{ list-style: none; padding-left: 0 !important; }}
  .tools li {{ display: flex; align-items: center; gap: 1.8mm; margin: 1mm 0 !important; }}
  .note {{ font-size: 8.3pt; color: #546e7a; }}
  footer {{ margin-top: 2mm; font-size: 8pt; color: #78909c; text-align: right; }}
</style>
</head>
<body>
<header>
  <h1>かたちづくり つかいかた</h1>
  <p>かたちと もじで、ネームプレートや キーホルダーを つくろう！</p>
</header>

<div class="top">
<div class="screen">
  <img src="img/screen.jpg" alt="がめん">
  <div class="tag" style="left:16%; top:9.5%">べんりな ボタン</div>
  <div class="tag" style="right:1%; top:9.5%">3Dプリントに おくる</div>
  <div class="tag" style="left:6%; top:20%">みかたを かえる</div>
  <div class="tag" style="left:6%; top:51%">ほる・もる・あな</div>
  <div class="tag" style="left:34%; top:82%">つくる ばしょ（10cm × 10cm）</div>
  <div class="tag" style="right:11%; top:44%">かたちの パネル</div>
</div>

  <div class="card final">
    <h2><span class="n">★</span>できたら 3Dプリントに おくる</h2>
    <ol>
      <li>みぎうえの {sv('print', 's primary')} を おす（かたちを えらんでいると、<b>えらんだ かたちだけ</b> おくるよ）</li>
      <li>さくひんの え を みて、よければ <b>「おくる」</b>（なおしたいときは「やめる」）</li>
      <li><b>「さくひんの ばんごう」</b>（4もじ）が でたら、<b class="em">せんせいに ばんごうを おしえてね</b></li>
    </ol>
    <img class="dlg" src="img/dialog.jpg" alt="おくる かくにん">
    <p class="note" style="margin:0">10cm × 10cm から はみだすと「はみだしているよ」と でるので、なかに おさめてね。</p>
  </div>
</div>

<div class="grid">
  <div class="card">
    <h2><span class="n">1</span>かたちを おく</h2>
    <p>みぎの <b>かたちの パネル</b>を クリックすると でてくるよ。</p>
    <ul>
      <li><b>どだい</b> … あなの あいた プレート（うごかす・まわす だけ）</li>
      <li><b>かたち</b> … しかく・まる・ハート・ほし など</li>
      <li>{sv('text', 's')} <b>もじ</b> … キーボードで もじを うつ</li>
      <li>{sv('pen', 's')} <b>てがき</b> … かいて「かんせい」で おける</li>
      <li>{RING} <b>ストラップホール</b> … ふちに かさねて ひもを とおす</li>
    </ul>
  </div>

  <div class="card">
    <h2><span class="n">2</span>えらぶ・うごかす</h2>
    <ul>
      <li>かたちを <b>クリック</b>で えらぶ。<b>ひだりドラッグ</b>で うごかす</li>
      <li>いくつも えらぶ：なにもない ところから ひだりドラッグで <b>わくを かく</b>／<span class="key">Shift</span>＋クリック</li>
      <li>なにもない ところを クリックすると、えらぶのを やめる</li>
    </ul>
  </div>

  <div class="card">
    <h2><span class="n">3</span>おおきさ・あつさ・むき</h2>
    <div class="handles">
      <img src="img/handles.jpg" alt="ハンドル">
      <div class="legend">
        <div><span class="hdl"></span><b>しかく</b>…ひっぱって おおきさ</div>
        <div><span class="hdl tri"></span><b>さんかく</b>…あつさ（1〜4mm）</div>
        <div><span class="hdl pie"></span><b>まる</b>…まわして むき</div>
        <div class="note">うごかすと そばに すうじが でるよ。したの パネルに すうじを うっても かえられる</div>
      </div>
    </div>
  </div>

  <div class="card">
    <h2><span class="n">4</span>いろ・ほる・もる・あな</h2>
    <p><span class="dot" style="background:#E53935"></span> <span class="dot" style="background:#FDD835"></span> <span class="dot" style="background:#43A047"></span> <span class="dot" style="background:#1E88E5"></span> したの パネルで いろを えらぶ（4しょく）</p>
    <p>かたちを ほかの かたちに <b>かさねて えらぶ</b>と、ひだりの ボタンが <b>あおく</b> なるよ</p>
    <ul class="tools">
      <li>{tool('carve', 'ほる')}<span>したの かたちが <b class="em">1mm へこむ</b>（かさねた かたちは きえる）</span></li>
      <li>{tool('raise', 'もる')}<span>したより <b class="em">1mm あつく</b> なる（かたちは のこる）</span></li>
      <li>{tool('holeThrough', 'あな')}<span>したまで <b class="em">つきぬける あな</b>（かさねた かたちは きえる）</span></li>
    </ul>
  </div>

  <div class="card">
    <h2><span class="n">5</span>べんりな ボタン</h2>
    <div class="row" style="flex-wrap:wrap; gap:1.2mm 3mm">
      <span class="row">{sv('undo')}もとに もどす</span>
      <span class="row">{sv('redo')}やりなおす</span>
      <span class="row">{sv('copy')}コピー</span>
      <span class="row">{sv('trash', 'red')}けす</span>
      <span class="row">{sv('group')}ひとつに まとめる</span>
    </div>
    <p class="note" style="margin-top:1mm">まちがえたら <span class="key">Ctrl</span>＋<span class="key">Z</span> でも もどせるよ。まとめると、いっしょに うごかせる。</p>
  </div>

  <div class="card">
    <h2><span class="n">6</span>みかたを かえる</h2>
    <ul>
      <li><b>みぎドラッグ</b> … ぐるっと まわして みる</li>
      <li><b>ホイール</b> … ちかく／とおく</li>
    </ul>
    <div class="row" style="gap:2.4mm">
      <span class="row">{sv('home')}はじめの みかた</span>
      <span class="row">{sv('top')}うえから</span>
      {sv('zoomIn')}{sv('zoomOut')}
    </div>
  </div>
</div>
<footer>かたちづくり（3Dプリンター ワークショップ）</footer>
</body>
</html>
'''
(HERE / 'manual.html').write_text(html, encoding='utf-8')
print('manual.html を作りました')
