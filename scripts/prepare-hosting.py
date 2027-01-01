#!/usr/bin/env python3
"""Stage reviewed website assets only; never deploy the repository root."""
from pathlib import Path
import hashlib, os, re
import json
import shutil
import subprocess

ROOT = Path(__file__).resolve().parents[1]
DEST = ROOT / ".firebase-dist"
ROOT_FILES = {
    "index.html", "styles.css", "script.js", "analytics.js", "icon.svg",
    "brand-type.css", "brand-theme.css", "app-brand.css", "family-consent.css", "release.json", "windows.html", "windows-release.json", "platform-downloads.css",
}
ASSET_EXTENSIONS = {".woff2", ".woff", ".svg", ".png", ".jpg", ".jpeg", ".webp", ".ico", ".gif"}
APP_NOTICES = {"app/THIRD_PARTY_NOTICES.txt", "app/index.html", "app/legacy.html", "app/demo-guide.js"}

def allowed(name):
    parts = Path(name).parts
    if any(part.startswith(".") for part in parts):
        return False
    return (name in {"assets/fonts/work-sans-OFL.txt", "assets/fonts/oswald-OFL.txt", "assets/fonts/jetbrains-mono-OFL.txt"}
            or name in ROOT_FILES or name in APP_NOTICES
            or (name in {"assets/demos/player.js", "assets/demos/player.css"})
            or (parts[0] == "assets" and Path(name).suffix in ASSET_EXTENSIONS)
            or (name.startswith("app/assets/") and Path(name).suffix in ASSET_EXTENSIONS)
            or (name.startswith("app/licenses/") and Path(name).suffix == ".txt")
            or name in {"downloads/START_HERE.txt", "assets/platforms/LICENSE.txt"})

tracked = subprocess.check_output(["git", "ls-files", "-z"], cwd=ROOT).decode().split("\0")
reviewed_demos = [str(p.relative_to(ROOT)) for p in (ROOT / "assets/demos").glob("*") if p.suffix in {".gif", ".jpg", ".js", ".css"}]
reviewed_demo_guide = ["app/demo-guide.js"]
files = sorted({name for name in tracked + reviewed_demos + reviewed_demo_guide if name and allowed(name)})
assert ROOT_FILES <= set(files), "Required website assets are missing"
for name in files:
    assert not (ROOT / name).is_symlink(), f"Symlink is not publishable: {name}"
    assert (ROOT / name).is_file(), f"Missing file: {name}"
release = json.loads((ROOT / "release.json").read_text())
assert release["download"] == "https://accounts.lazo.tools/signup?product=pencil"
assert release["product"] == "pencil"
expected = f'Pencil {release["version"]} · Build {release["buildNumber"]}'
assert expected in (ROOT / 'index.html').read_text(), 'Pencil version and build must match release.json'
if DEST.exists():
    assert DEST.is_dir() and not DEST.is_symlink()
    shutil.rmtree(DEST)
DEST.mkdir()
manifest = {}
for name in files:
    target = DEST / name
    target.parent.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(ROOT / name, target)
    if name == 'index.html':
        # Link to the public help page without embedding the raw invite.
        invite = os.getenv('LAZO_DISCORD_URL')
        mail = os.getenv('LAZO_SUPPORT_EMAIL', 'connect@lazo.tools')
        links=[]
        if invite != '':
            if invite is not None and not re.fullmatch(r'https://(?:discord[.]gg/|discord[.]com/invite/)[a-zA-Z0-9_-]+',invite):
                raise ValueError('Invalid Discord invite')
            links.append(f'<a data-help="discord" href="https://lazo.tools/discord/">Join Lazo on Discord</a>')
        if mail:
            if not re.fullmatch(r'[A-Za-z0-9._+-]+@lazo[.]tools',mail):
                raise ValueError('Invalid support address')
            links.append(f'<a data-help="email" href="mailto:{mail}">Email support</a>')
        if not links:
            links.append('<a href="https://lazo.tools/discord/">Setup help</a>')
        target.write_text(target.read_text().replace('<!-- lazo-support -->',' '.join(links)))
    manifest[name] = hashlib.sha256(target.read_bytes()).hexdigest()
print(json.dumps({"files":len(files), "bytes":sum((DEST/name).stat().st_size for name in files),
                  "pencilVersion":release["version"], "pencilBuild":release["buildNumber"],
                  "manifestSha256":hashlib.sha256(json.dumps(manifest, sort_keys=True).encode()).hexdigest()}, indent=2))
