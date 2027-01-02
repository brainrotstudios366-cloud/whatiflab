#!/bin/bash
# usage (inside or with work dir):  ./make.sh preview [t1 t2 ...]   -> assemble VO, build, frames + sheet.jpg, JS errors / WORD? / OVERFLOW warnings
#                                    ./make.sh render                 -> SFX dump, audio mix, loudnorm, render (short: 2 parts, long: 12 parts + thumbnail.jpg), mux -> short.mp4
#                                    KEEPSEG=1 ./make.sh render       -> resume: keep finished segments
cd "$(dirname "$0")"
mode=$1; shift
if [ "$mode" = preview ]; then
  python3 assemble.py || exit 1
  ./build.sh
  DUR=$(python3 -c "import json;print(json.load(open('vo/timing.json'))['dur'])")
  if [ $# -eq 0 ]; then set -- $(python3 -c "
import json;d=json.load(open('vo/timing.json'));L=d['lines'];D=d['dur']
ts=[0.0]+[round(l['t1']-0.05,2) for l in L]+[round(D-0.1,2)]
print(' '.join('%g'%x for x in ts))"); fi
  rm -f rt_*.jpg
  node rt.js "$@" 2>&1 | grep -v "^$" | sort | uniq -c | head -40
  python3 - "$@" <<'EOF'
import sys
from PIL import Image
ts=sys.argv[1:];im0=Image.open(f'rt_{float(ts[0]):g}.jpg');w,h=(480,270) if im0.width>im0.height else (360,640);cols=min(4 if w>h else 6,len(ts));rows=(len(ts)+cols-1)//cols
S=Image.new('RGB',(w*cols,h*rows),(40,40,40))
for i,t in enumerate(ts):
    S.paste(Image.open(f'rt_{float(t):g}.jpg').resize((w,h)),((i%cols)*w,(i//cols)*h))
S.save('sheet.jpg',quality=85);print('sheet.jpg',len(ts),'frames')
EOF
  echo "DUR=$DUR"
  exit 0
fi
if [ "$mode" = render ]; then
  ./build.sh
  HOLZ=$(python3 -c "import json;print(1 if json.load(open('spec.json')).get('mode')=='holz' else 0)")
  if [ "$HOLZ" = 1 ]; then AUD=audio_holz.py; export CRF=${CRF:-23}; else AUD=audio.py; fi
  node dump.js >/dev/null && python3 $AUD || exit 1
  ffmpeg -loglevel error -y -i mix.wav -af "loudnorm=I=-14:TP=-1.5:LRA=11,alimiter=limit=0.8:level=false,volume=1dB" -ar 48000 -ac 2 sfx_norm.wav
  NF=$(node -e "const d=require('./vo/timing.json');console.log(Math.round(d.dur*30))")
  LONG=$(python3 -c "import json;print(1 if json.load(open('spec.json')).get('mode')=='long' else 0)")
  if [ "$LONG" = 1 ]; then NS=12; NW=3; node thumb.js; else NS=2; NW=2; fi
  mkdir -p seg; [ "$KEEPSEG" = 1 ] || rm -f seg/*
  # segment i covers frames [i*NF/NS, (i+1)*NF/NS); finished segments are kept if KEEPSEG=1 (resume)
  work(){ for i in $(seq $1 $NW $((NS-1))); do [ -f seg/s$i.mp4 ] && continue; node rscene.js $(( i*NF/NS )) $(( (i+1)*NF/NS )) seg/s$i.mp4; done; }
  for w in $(seq 0 $((NW-1))); do work $w & done; wait
  : > concat.txt; for i in $(seq 0 $((NS-1))); do echo "file 'seg/s$i.mp4'" >> concat.txt; done
  ffmpeg -loglevel error -y -f concat -safe 0 -i concat.txt -c copy video_only.mp4 && \
  ffmpeg -loglevel error -y -i video_only.mp4 -i sfx_norm.wav -c:v copy -c:a aac -b:a 160k -shortest -movflags +faststart short.mp4 && echo ALL_OK
  ls seg/*.part.mp4 2>/dev/null && echo "WARNING: unfinished segments"
  ffmpeg -hide_banner -i short.mp4 -af volumedetect -f null - 2>&1 | grep -E "mean_volume|max_volume"
  exit 0
fi
echo "usage: ./make.sh preview [times] | render"
