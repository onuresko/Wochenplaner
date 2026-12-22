"""Erstellt die eigenständige HTML-Datei mit Python 3, ohne externe Pakete."""
import argparse
import json
from pathlib import Path
import re
from urllib.parse import quote

ROOT = Path(__file__).resolve().parent
SRC = ROOT / 'src'
INDEX = ROOT / 'index.html'
WEB_LINKS = '''<link rel="manifest" href="./manifest.webmanifest">
<link rel="apple-touch-icon" sizes="180x180" href="./apple-touch-icon.png">
<link rel="icon" type="image/png" sizes="32x32" href="./favicon-32.png">
'''
ORDER = ['derived','paint','model','year','recommend','ui','dialogs','preview','updates','main']
DATA = ['assets','wpPoppinsLicence','wpFontLicence','thirdPartyLicenses','pdfWorker','pdfWrite','pdfRead']

def extract(html):
    parts = re.findall(r'(<script [^>]*id="([^"]*)"[^>]*>.*?</script>)',html,re.S)
    blocks = {name:tag for tag,name in parts if name in DATA}
    if set(blocks)!=set(DATA):
        raise SystemExit('In index.html fehlen Bilddaten, Schriften oder Bibliotheken.')
    return blocks

def element(data):
    return data[data.index('>')+1:-len('</script>')]

def assemble(assets=None):
    blocks = extract(INDEX.read_text(encoding='utf-8'))
    if assets:
        source=Path(assets).read_text(encoding='utf-8')
        content=json.loads(source)
        if not content.get('images') or not content.get('drawings'):
            raise SystemExit('Bilder oder Symbole fehlen.')
        data=json.dumps(content,ensure_ascii=False,separators=(',',':')).replace('<',r'\u003c')
        blocks['assets']='<script id="assets" type="application/json">'+data+'</script>'
    frame=(SRC/'frame.html').read_text(encoding='utf-8').replace('%%CSS%%',(SRC/'style.css').read_text(encoding='utf-8'))
    tab_icon=(SRC/'tab-icon.svg').read_text(encoding='utf-8').strip()
    frame=frame.replace('%%TAB_ICON%%',quote(tab_icon,safe=''))
    # Die direkt aus der App weitergegebene Datei funktioniert ohne Begleitdateien.
    shell=frame.replace('%%WEB_LINKS%%','')
    frame=frame.replace('%%WEB_LINKS%%',WEB_LINKS)
    if frame.count(WEB_LINKS)!=1 or not tab_icon or 'data:image/svg+xml,%3Csvg' not in frame:
        raise SystemExit('Bitte die Verweise auf die App-Symbole prüfen.')
    code="(()=>{\n'use strict';\nconst shell="+json.dumps(shell,ensure_ascii=False)+";\n"
    code+='\n'.join((SRC/(name+'.js')).read_text(encoding='utf-8') for name in ORDER)+"\n})();"
    if '</script' in code.lower() or frame.count('%%SCRIPTS%%')!=1:
        raise SystemExit('Bitte die HTML-Vorlage oder den JavaScript-Code prüfen.')
    html=frame.replace('%%SCRIPTS%%','\n'.join(blocks[k] for k in DATA)+'\n<script id="appCode" type="text/javascript">'+code+'</script>\n')
    return html.encode('utf-8')

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check',action='store_true',help='Stimmt index.html mit den Quellen überein?')
    parser.add_argument('--export-assets',metavar='DATEI',help='Bild- und Schriftdaten aus der HTML-Datei auslesen')
    parser.add_argument('--assets',metavar='DATEI',help='Aktualisierte Bild- und Schriftdaten einbetten')
    parser.add_argument('--release',metavar='ORDNER',help='Die eigenständige Datei Wochenplaner.html erzeugen')
    cfg=parser.parse_args()
    if cfg.export_assets:
        value=element(extract(INDEX.read_text(encoding='utf-8'))['assets'])
        with Path(cfg.export_assets).open('x',encoding='utf-8') as out:
            json.dump(json.loads(value),out,indent=2,ensure_ascii=False)
        return
    html=assemble(cfg.assets)
    if cfg.check:
        if INDEX.read_bytes()!=html:
            raise SystemExit('Die Quellen und index.html weichen voneinander ab.')
        print('Die HTML-Datei entspricht den Quellen.')
        return
    temp=INDEX.with_suffix('.tmp')
    temp.write_bytes(html)
    temp.replace(INDEX)
    if cfg.release:
        directory=Path(cfg.release)
        directory.mkdir(parents=True,exist_ok=True)
        (directory/'Wochenplaner.html').write_bytes(html.replace(WEB_LINKS.encode('utf-8'),b'',1))
    print(f'Wochenplaner erstellt ({len(html)} Bytes).')

if __name__=='__main__':
    main()
