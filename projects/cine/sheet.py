import sys
from PIL import Image
out=sys.argv[1];ts=sys.argv[2:];w,h=270,480;cols=5;rows=(len(ts)+cols-1)//cols
S=Image.new('RGB',(w*cols,h*rows))
for i,t in enumerate(ts):S.paste(Image.open(f'rt_{t}.jpg').resize((w,h)),((i%cols)*w,(i//cols)*h))
S.save(out,quality=85)
