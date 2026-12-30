#!/bin/sh
# m.sh tag 'FO-json' : ftq QS=2 + tcube für t3 s1 t1
tag=$1; fo=${2:-{\}}
for v in t3 s1 t1; do (cd /home/claude/p1 && QS=2 FO="$fo" node /home/claude/nobtime/ki/code/p1/ftq.js $v /home/claude/p1/f_${tag}_$v.json 2>/dev/null; printf "%s %s " $tag $v; V=$V node /home/claude/nobtime/ki/code/p1/tcube.js /home/claude/p1/f_${tag}_$v.json /home/claude/nobtime/ki/labels/cube3_$v.json) & done; wait
