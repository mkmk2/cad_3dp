# shoot.cjs で撮った画面から、マニュアルに使う部分を切り出して JPEG にする
import json
from pathlib import Path
from PIL import Image
IMG = Path(__file__).resolve().parent / 'img'
b = json.loads((IMG / 'boxes.json').read_text())
def crop(im, k):  # 画面は 2倍 の解像度で撮っている
    x, y, w, h = b[k]
    return im.crop((int(x * 2), int(y * 2), int((x + w) * 2), int((y + h) * 2)))
crop(Image.open(IMG / 'screen-sel.png'), 'heart').save(IMG / 'handles.png')
crop(Image.open(IMG / 'screen-dlg.png'), 'dialog').save(IMG / 'dialog.png')
for name, w, q in [('screen', 1250, 78), ('dialog', 520, 78), ('handles', 440, 85)]:
    im = Image.open(IMG / f'{name}.png').convert('RGB')
    im.resize((w, round(im.height * w / im.width)), Image.LANCZOS).save(IMG / f'{name}.jpg', quality=q)
print('img/*.jpg を作りました')
