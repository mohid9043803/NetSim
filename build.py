"""Rebuild the web engine and single-file distribution. Python 3.9+, Zig 0.13.0."""
import base64, os, re, subprocess, sys, tempfile
from pathlib import Path
os.chdir(Path(__file__).resolve().parent)
web = Path('web')
if '--web-only' not in sys.argv:
    zig = os.environ.get('ZIG', 'zig')
    with tempfile.TemporaryDirectory() as temp:
        obj = Path(temp) / 'bridge.o'
        wasm = Path(temp) / 'engine.wasm'
        subprocess.run([zig,'c++','-target','wasm32-wasi','-std=c++17','-fno-exceptions',
                        '-Os','-c','cpp/web/Bridge.cpp','-o',obj],check=True)
        subprocess.run([zig,'cc','-target','wasm32-wasi','-mexec-model=reactor',
                        '-s',obj,'-o',wasm],check=True)
        data = base64.b64encode(wasm.read_bytes()).decode()
        (web/'generated/engine.js').write_text(
            '// Generated WebAssembly, rebuild from cpp/web/Bridge.cpp.\nconst binary="'+data+'";\n',
            encoding='utf8')
def inline(match):
    code=(web/match[1]).read_text(encoding='utf8')
    return '<script>\n'+code+'\n</script>'
html=(web/'index.html').read_text(encoding='utf8')
html=re.sub(r'<script src="([^"]+)"></script>',inline,html)
html=re.sub(r'<link rel="stylesheet" href="styles/main.css"\s*/?>',
            lambda m:'<style>\n'+(web/'styles/main.css').read_text(encoding='utf8')+'\n</style>',html)
assert 'src="' not in html and 'href="styles/' not in html
Path('dist').mkdir(exist_ok=True)
Path('dist/index.html').write_text(html,encoding='utf8')
if '--publish' in sys.argv:
    Path('index.html').write_text(html,encoding='utf8')
