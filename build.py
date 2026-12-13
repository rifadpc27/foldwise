"""Build an offline edition from the project files using only the standard library."""
from base64 import b64encode
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parent
OUT = ROOT / "dist"
FILES = [
    "index.html", "style.css", "core.js", "art.js", "study.js", "app.js",
    "LICENSE", "README.md", ".gitignore", ".github/workflows/checks.yml",
    "examples/reading.csv", "docs/preview.png", "build.py",
    "checks/core.test.cjs", "checks/browser.cjs", "checks/study.cjs", "CONTRIBUTING.md",
]


def build():
    OUT.mkdir(exist_ok=True)
    sources = {name: (ROOT / name).read_bytes() for name in FILES}
    archive = OUT / "Foldwise-1.1-source.zip"
    with ZipFile(archive, "w") as bundle:
        for name, data in sources.items():
            meta = ZipInfo("foldwise/" + name, (2026, 12, 13, 0, 0, 0))
            meta.create_system = 3
            meta.external_attr = 0o100644 << 16
            bundle.writestr(meta, data, compress_type=ZIP_DEFLATED)
    with ZipFile(archive) as bundle:
        if bundle.testzip() is not None:
            raise RuntimeError("Failed ZIP verification")

    page = sources["index.html"].decode("utf-8")
    sheet = sources["style.css"].decode("utf-8")
    page = page.replace('<link rel="stylesheet" href="style.css">', f"<style>\n{sheet}\n</style>")
    for name in ("core.js", "art.js", "study.js", "app.js"):
        js = sources[name].decode("utf-8")
        if "</script" in js.lower():
            raise ValueError("Inline script contains a closing tag")
        page = page.replace(f'<script src="{name}"></script>', f"<script>\n{js}\n</script>")
    if '<script src=' in page or 'rel="stylesheet"' in page:
        raise ValueError("Incomplete offline build")
    # Keep a copy of the exact clean source distribution in the offline file.
    code = b64encode(archive.read_bytes()).decode("ascii")
    page = page.replace("</body>", f'<script id="sourceZip" type="application/octet-stream">{code}</script>\n</body>')
    (OUT / "Foldwise-1.1.html").write_bytes(page.encode("utf-8"))
    print(f"Created Foldwise-1.1.html and {archive.name} in {OUT}")


if __name__ == "__main__":
    build()
