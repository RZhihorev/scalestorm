import base64
import json
import mimetypes
import os
import re
import shutil
import subprocess
import sys
from pathlib import Path
from typing import TypedDict

ROOT = Path(__file__).resolve().parent
ENTRY = ROOT / "js" / "main.js"

APP_NAME = "Scalestorm"
ICO_SRC: str | None = "assets/icons/scalestorm.ico"
DIST = ROOT / "dist"
APP_DIR = DIST / APP_NAME

IMPORT_RE = re.compile(
    r"""(\bfrom\s*|\bimport\s*\(\s*|\bimport\s+)"""
    r"""(["'])(\.{1,2}/[^"']+)\2"""
)
CSS_URL_RE = re.compile(r"""url\((["']?)(?!data:|https?:)([^)"']+)\1\)""")
CSS_LINK_RE = re.compile(
    r"""<link[^>]+href=["']\.?/?style\.css[^"']*["'][^>]*>""", re.I
)
JS_TAG_RE = re.compile(
    r"""<script[^>]+src=["']\.?/?js/main\.js[^"']*["'][^>]*>"""
    r"""\s*</script>""",
    re.I,
)
ICON_LINK_RE = re.compile(
    r"""<link[^>]+rel=["'](?:shortcut )?icon["'][^>]*>""", re.I
)
ASSET_RE = re.compile(r"""(\b(?:href|src)=)(["'])(assets/[^"']+)\2""")
EXTERNAL_RE = re.compile(r"""(?:src|href)=["'](https?://[^"']+)["']""")
SUSPECT_RE = re.compile(
    r"""\bfetch\s*\(|\bimport\s*\(\s*[^\s"'`]|import\.meta|assets/"""
)

mimetypes.add_type("font/ttf", ".ttf")
mimetypes.add_type("font/otf", ".otf")
mimetypes.add_type("font/woff", ".woff")
mimetypes.add_type("font/woff2", ".woff2")
mimetypes.add_type("image/x-icon", ".ico")


class Module(TypedDict):
    src: str
    deps: dict[str, str]


mods: dict[str, Module] = {}


def find_ico() -> Path:
    if ICO_SRC:
        p = Path(ICO_SRC)
        p = p if p.is_absolute() else ROOT / p
        if p.exists():
            return p
        sys.exit(f"Не найден ico: {p}")
    for folder in (ROOT / "assets", ROOT):
        found = sorted(folder.glob("*.ico"))
        if found:
            return found[0]
    sys.exit("Не найден .ico (положите в assets/ или задайте ICO_SRC)")


def key(p: Path) -> str:
    return p.relative_to(ROOT).as_posix()


def to_data_uri(rel: str) -> str:
    rel = rel.split("?")[0].split("#")[0]
    f = (ROOT / rel).resolve()
    if not f.exists():
        print("Внимание: не найден файл", rel)
        return rel
    mime = mimetypes.guess_type(f.name)[0] or "application/octet-stream"
    data = base64.b64encode(f.read_bytes()).decode()
    return f"data:{mime};base64,{data}"


def collect(path: Path) -> None:
    k = key(path)
    if k in mods:
        return
    src = path.read_text(encoding="utf-8")
    deps: dict[str, str] = {}
    mods[k] = {"src": src, "deps": deps}
    for m in IMPORT_RE.finditer(src):
        spec = m.group(3)
        target = (path.parent / spec).resolve()
        if not target.exists():
            sys.exit(f"Не найден модуль {spec} в {k}")
        deps[spec] = key(target)
        collect(target)


def make_shortcut(html_path: Path, ico_path: Path) -> Path:
    if sys.platform == "win32":
        lnk = DIST / f"{APP_NAME}.lnk"
        ps = (
            "$s=(New-Object -ComObject WScript.Shell)"
            ".CreateShortcut($env:LNK_PATH);"
            "$s.TargetPath=$env:LNK_TARGET;"
            "$s.WorkingDirectory=$env:LNK_WD;"
            "$s.IconLocation=$env:LNK_ICO+',0';"
            "$s.Save()"
        )
        env = dict(
            os.environ,
            LNK_PATH=str(lnk),
            LNK_TARGET=str(html_path),
            LNK_WD=str(html_path.parent),
            LNK_ICO=str(ico_path),
        )
        r = subprocess.run(
            ["powershell", "-NoProfile", "-NonInteractive",
             "-Command", ps],
            env=env,
            capture_output=True,
            text=True,
        )
        if r.returncode != 0:
            print("Не удалось создать .lnk:", r.stderr.strip())
        return lnk
    desk = DIST / f"{APP_NAME}.desktop"
    desk.write_text(
        "[Desktop Entry]\nType=Application\n"
        f"Name={APP_NAME}\n"
        f'Exec=xdg-open "{html_path}"\n'
        f"Icon={ico_path}\nTerminal=false\n",
        encoding="utf-8",
    )
    desk.chmod(0o755)
    return desk


LOADER = """
<script id="mods" type="application/json">%s</script>
<script>
(function () {
  var M = JSON.parse(document.getElementById('mods').textContent);
  var U = {}, busy = {};
  function load(k) {
    if (U[k]) return U[k];
    if (busy[k]) throw new Error('Циклическая зависимость: ' + k);
    busy[k] = true;
    var s = M[k].src, deps = M[k].deps;
    Object.keys(deps).forEach(function (spec) {
      var url = load(deps[spec]);
      s = s.split("'" + spec + "'").join("'" + url + "'")
           .split('"' + spec + '"').join('"' + url + '"');
    });
    U[k] = URL.createObjectURL(new Blob([s], { type: 'text/javascript' }));
    return U[k];
  }
  function start() {
    import(load('js/main.js')).catch(function (e) {
      console.error(e);
      alert('Ошибка запуска: ' + e.message);
    });
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();
</script>
"""


def main() -> None:
    ico_src = find_ico()
    collect(ENTRY)

    css = (ROOT / "style.css").read_text(encoding="utf-8")
    css = CSS_URL_RE.sub(
        lambda m: f"url({to_data_uri(m.group(2))})", css
    )

    mods_json = json.dumps(mods, ensure_ascii=False)
    mods_json = mods_json.replace("<", "\\u003c")
    loader = LOADER % mods_json

    html = (ROOT / "index.html").read_text(encoding="utf-8")

    html, n1 = CSS_LINK_RE.subn(
        lambda m: "<style>\n" + css + "\n</style>", html, count=1
    )
    html, n2 = JS_TAG_RE.subn(lambda m: loader, html, count=1)
    if not n1:
        print("Внимание: <link ... style.css> не найден, CSS не встроен")
    if not n2:
        print("Внимание: <script src=js/main.js> не найден, "
              "модули не встроены")

    ico_name = f"{APP_NAME}.ico"
    icon_tag = f'<link rel="icon" type="image/x-icon" href="{ico_name}">'
    html, n3 = ICON_LINK_RE.subn(lambda m: icon_tag, html, count=1)
    if not n3:
        html, n4 = re.subn(
            r"</head>", lambda m: icon_tag + "\n</head>",
            html, count=1, flags=re.I,
        )
        if not n4:
            print("Внимание: <head> не найден, favicon не добавлен")

    html = ASSET_RE.sub(
        lambda m: f'{m.group(1)}"{to_data_uri(m.group(3))}"', html
    )

    for m in EXTERNAL_RE.finditer(html):
        print("Внешняя ссылка (нужен интернет):", m.group(1))
    for k, v in mods.items():
        if SUSPECT_RE.search(v["src"]):
            print("Проверьте fetch/import.meta/assets в", k)

    if APP_DIR.exists():
        shutil.rmtree(APP_DIR)
    APP_DIR.mkdir(parents=True)

    html_path = APP_DIR / f"{APP_NAME}.html"
    ico_path = APP_DIR / ico_name
    html_path.write_text(html, encoding="utf-8")
    shutil.copyfile(ico_src, ico_path)

    link = make_shortcut(html_path, ico_path)

    print(f"Готово: {html_path} "
          f"({len(html) // 1024} КБ, модулей: {len(mods)})")
    print(f"Ярлык: {link}")


if __name__ == "__main__":
    main()
