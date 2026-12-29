#!/bin/sh
# Arbeitsumgebung fürs KI-Training wiederherstellen (jeder Nacht-Lauf startet hiermit)
set -e
K=$(cd "$(dirname "$0")" && pwd)
mkdir -p /home/claude/ml2 /home/claude/rec /home/claude/eng /home/claude/nv
cp "$K"/code/*.py "$K"/code/kimodel.js /home/claude/ml2/
cp "$K"/code/tend.js "$K"/code/tfull.js /home/claude/ml2/; mkdir -p /home/claude/ml2/real
cp "$K"/code/cube.py /home/claude/rec/
cp "$K"/code/recon-engine3.js "$K"/code/t12.js "$K"/code/t20.js /home/claude/eng/
cp "$K"/models/*.json /home/claude/ml2/
cp "$K"/gt_t3.json /home/claude/ml2/
cd /home/claude/nv
for p in t1:videos/t1_front.mov t2:videos/t2_side.mp4 t3:videos/t3_top.mp4 s1:../_recon/solve-01.mp4; do n=${p%%:*}; f=${p#*:}
  [ -f $n.raw ] && continue
  ffmpeg -v error -y -i "$K/$f" -vf "fps=10,scale=432:768" -pix_fmt rgba -f rawvideo $n.body
  python3 -c "import struct,os;n='$n';s=os.path.getsize(n+'.body');k=s//(432*768*4);open(n+'.raw','wb').write(struct.pack('<3I',432,768,k)+open(n+'.body','rb').read())"
  rm $n.body
done
echo "Umgebung bereit: Code in /home/claude/ml2, Videos als /home/claude/nv/t1.raw t2.raw t3.raw s1.raw (432x768, 10 fps; s1 = _recon/solve-01, Prüfvideo mit Hand-Rekonstruktion)"
