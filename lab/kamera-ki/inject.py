import sys,re
s=open('/home/claude/nobtime/index.html').read();w=open(sys.argv[1]).read();js=open('js/nt_ai.js').read().replace("if(typeof module!='undefined')module.exports=NTAI;","")
blk='<script id="ntai">/* v216 Würfel-KI (eigenes trainiertes Netz, Gewichte 8 Bit) */\n'+js+'\ntry{NTAI.load('+w+')}catch(e){console.warn("NTAI",e)}\n</script>\n'
if '<script id="ntai">' in s:
    i=s.index('<script id="ntai">');j=s.index('</script>\n',i)+10;s=s[:i]+blk+s[j:]
else:
    i=s.index('<style>/* v214: Kamera-Tracking');s=s[:i]+blk+s[i:]
open('/home/claude/nobtime/index.html','w').write(s);print('ok',len(blk))
