from pathlib import Path as P
import re,base64,zipfile
out=P('/mnt/data')
out.mkdir(exist_ok=True,parents=True)
d=P('dist')
s=(d/'index.html').read_text()
js=next(d.glob('assets/*.js')).read_text()
css=next(d.glob('assets/*.css')).read_text()
for f in d.iterdir():
 if f.suffix not in ('.png','.mp3','.ttf'):continue
 u='data:'+{'.png':'image/png','.mp3':'audio/mpeg','.ttf':'font/ttf'}[f.suffix]+';base64,'+base64.b64encode(f.read_bytes()).decode()
 for prefix in ('../','./','/'):
  css=css.replace(prefix+f.name,u)
  js=js.replace(prefix+f.name,u)
s=re.sub(r'<script.*?</script>','',s)
s=re.sub(r'<link\b[^>]*rel="stylesheet"[^>]*>',lambda m:'<style>'+css+'</style>',s)
s=s.replace('</body>','<script>'+js.replace('</script','<\\/script')+'</script></body>')
html=out/'Merry-Crisis-V2.html'
html.write_text(s)
with zipfile.ZipFile(out/'Merry-Crisis-V2.zip','w',zipfile.ZIP_DEFLATED,compresslevel=6) as z:
 for f in [*P('public').glob('*'),*P('src').glob('*'),*P('.').glob('*.json'),P('index.html'),P('.gitignore'),P('vite.config.ts'),P('README.md'),P('THIRD_PARTY.md'),P('export.py')]:z.write(f)
 z.write(html,html.name)
 for f in d.rglob('*'):
  if f.is_file():z.write(f)
 assert z.testzip() is None
print('HTML:',html.stat().st_size,'ZIP:',(out/'Merry-Crisis-V2.zip').stat().st_size)
