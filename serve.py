#!/usr/bin/env python3
"""Local inspection server. Binds to loopback only and never exposes raw database files."""
import sys,json,os,webbrowser,argparse,gzip,time,threading
from pathlib import Path
ROOT=Path(__file__).resolve().parent
sys.path.insert(0,str(ROOT/'tools'))
from service import Reader
import books,rootaudit
from urllib.parse import parse_qs,urlparse
from http.server import BaseHTTPRequestHandler,ThreadingHTTPServer
SITE=ROOT/'site'
FILES={'/':('index.html','text/html'),'/index.html':('index.html','text/html'),'/ui.css':('ui.css','text/css'),'/ui.js':('ui.js','text/javascript'),'/rules.js':('rules.js','text/javascript'),'/glyph.woff2':('glyph.woff2','font/woff2'),'/gentium.ttf':('gentium.ttf','font/ttf'),'/devanagari.ttf':('devanagari.ttf','font/ttf')}
for asset in ('atlas.js','families.js','compare.js','roman.js','english.js','languages.js','catalog.js','grammar.js','catalog.css'):
 FILES['/'+asset]=(asset,'text/css' if asset.endswith('css') else 'text/javascript')
class App(BaseHTTPRequestHandler):
 def log_message(self,*args):pass
 def send(self,obj,kind='application/json',code=200):
  if not isinstance(obj,bytes):obj=json.dumps(obj,ensure_ascii=False,separators=(',',':')).encode()
  self.send_response(code)
  if len(obj)>12000 and 'gzip' in self.headers.get('Accept-Encoding',''):
   obj=gzip.compress(obj,compresslevel=2);self.send_header('Content-Encoding','gzip')
  self.send_header('Content-Type',kind+'; charset=utf-8');self.send_header('Cache-Control','no-store')
  self.send_header('X-Content-Type-Options','nosniff')
  self.send_header('Content-Security-Policy',"default-src 'self'; object-src 'none'; frame-ancestors 'none'; base-uri 'none'")
  self.send_header('Referrer-Policy','no-referrer');self.send_header('Content-Length',str(len(obj)));self.end_headers()
  self.wfile.write(obj)
 def do_GET(self):
  if self.headers.get('Host') not in ('127.0.0.1:'+str(self.server.server_port),'localhost:'+str(self.server.server_port)):return self.send({},code=403)
  u=urlparse(self.path);p=u.path
  if p in FILES:
   f,kind=FILES[p]
   if (SITE/f).is_file():return self.send((SITE/f).read_bytes(),kind)
  if p.startswith('/licences/') and p.split('/')[-1] in ['LGPLLR.pdf','Vidyut.txt','Sandhi.txt','GreekInflexion.txt','LSJ.txt','Gentium.txt','Nagari.txt','DCS.md','Pancatantra.txt','NOTICE.md','SL_morph.xml.gz','SL_morph_dtd.txt','Heritage.py','slp_core.py','restore.py']:
   f=ROOT/'data/legal'/p.split('/')[-1]
   if f.is_file():return self.send(f.read_bytes(),'application/pdf' if f.suffix=='.pdf' else 'application/octet-stream' if f.suffix=='.gz' else 'text/plain')
  if p=='/status':return self.send(dict(name='ie-atlas',study=self.server.study))
  if not p.startswith('/api/'):return self.send({},code=404)
  a={k:v[0][:2048 if k in ('keys_gr','keys_sa') else 160] for k,v in parse_qs(u.query).items() if v}
  private=self.server.study and a.get('edition')=='study'
  l=a.get('lang','auto');h=a.get('h','')
  r=Reader(private)
  try:
   if p=='/api/info':
    out=r.info();out['rootAudit']=rootaudit.audit(ROOT/'data',private);out['books']=books.stats(private);out['studyAvailable']=self.server.study
    with books.connect(books.home(private)/'verbs.lex') as db:out['glossPairs']=db.execute('select zh,en from dcc').fetchall()
    f=ROOT/'data'/('study' if private else 'open')/'coverage.json'
    if f.exists():out['coverage']=json.loads(f.read_text())
    checks=f.with_name('checks.json')
    if checks.exists():out['checks']=json.loads(checks.read_text())
   elif p=='/api/roots':
    out=[[id,*row] for id in ['ed','ie','wp'] for row in r.dbs[id].execute('select h,pos,gloss,k from head order by h')]
   elif p=='/api/search':out=books.enrich(r,r.search(a.get('q',''),l,parts=a.get('probe')!='1'),a.get('q',''))
   elif p=='/api/article':
    out=r.article(l,h);out.update(books.hints(private,l,h))
   elif p=='/api/browse':out=books.browse(private,a)
   elif p=='/api/book':out=books.article(private,a)
   elif p=='/api/verbs':out=books.verbs(private,a)
   elif p=='/api/examples':out=r.examples(l,h,a.get('word',''),max(0,int(a.get('offset','0'))),a.get('source',''))
   else:return self.send({},code=404)
   self.send(out)
  except (ValueError,KeyError):self.send({'error':'請檢查語言與查詢參數。'},code=400)
  except (ConnectionResetError,BrokenPipeError):pass
  finally:r.close()
def main():
 p=argparse.ArgumentParser()
 p.add_argument('--port',type=int,default=8793);p.add_argument('--open',action='store_true')
 p.add_argument('--public-only',action='store_true');args=p.parse_args()
 can_study=not args.public_only and (ROOT/'data/study/mw.db').exists()
 port=args.port
 if args.open:
  from urllib.request import build_opener,ProxyHandler
  try:
   base='http://127.0.0.1:'+str(port)+'/'
   with build_opener(ProxyHandler({})).open(base+'status',timeout=.4) as resp:
    if json.load(resp)=={'name':'ie-atlas','study':can_study}:
     webbrowser.open(base+('#study' if can_study else '#open'));return
  except (ValueError,OSError):pass
 try:server=ThreadingHTTPServer(('127.0.0.1',port),App)
 except OSError:server=ThreadingHTTPServer(('127.0.0.1',0),App)
 server.study=can_study
 url='http://127.0.0.1:'+str(server.server_port)+'/'+('#study' if can_study else '#open')
 print('古希臘語・梵語比較形態學   '+url+'\n按 Control+C 可關閉此本機服務。',flush=True)
 if args.open:webbrowser.open(url)
 try:server.serve_forever()
 except KeyboardInterrupt:pass
 finally:server.server_close()
if __name__=='__main__':main()

