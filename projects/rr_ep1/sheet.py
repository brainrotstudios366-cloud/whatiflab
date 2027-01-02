import sys
from PIL import Image,ImageDraw
out=sys.argv[1];ts=sys.argv[2:];w,h=480,270;cols=4;rows=(len(ts)+cols-1)//cols
S=Image.new('RGB',(w*cols,h*rows));d=ImageDraw.Draw(S)
for i,t in enumerate(ts):S.paste(Image.open(f'rt/rt_{t}.jpg').resize((w,h)),((i%cols)*w,(i//cols)*h));d.text(((i%cols)*w+6,(i//cols)*h+4),t,fill=(255,255,0))
S.save(out,quality=85)
