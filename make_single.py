"""Pack site/ into one file, pa-permit-trainer.html, for phones and sharing."""
import base64, json, pathlib, re
root = pathlib.Path(__file__).parent; site = root / "site"
html = (site / "index.html").read_text()
uri = lambda p: "data:image/png;base64," + base64.b64encode(p.read_bytes()).decode()
signs = {p.stem: uri(p) for p in sorted((site / "img/signs").glob("*.png"))}
html = html.replace('href="img/signs/pa39.png"', f'href="{signs["pa39"]}"')
html = html.replace('<link rel="stylesheet" href="css/style.css">', "<style>\n" + (site / "css/style.css").read_text() + "</style>")
html = html.replace('<script src="js/lessons.js">', "<script>window.SIGN_DATA=" + json.dumps(signs) + "</script>\n<script src=\"js/lessons.js\">")
html = re.sub(r'<script src="(js/\w+\.js)"></script>', lambda m: "<script>\n" + (site / m[1]).read_text() + "</script>", html)
assert 'src="js/' not in html and 'href="css/' not in html
out = root / "pa-permit-trainer.html"; out.write_text(html); print(out.name, len(html) // 1024, "KB")
