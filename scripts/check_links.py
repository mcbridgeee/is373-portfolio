"""Fail if any page points at a local file or #anchor that doesn't exist."""
import re
import sys
from pathlib import Path

root = Path(__file__).resolve().parent.parent
pages = sorted(root.glob("*.html"))
ids = {
    page.name: set(re.findall(r'\sid="([^"]+)"', page.read_text(encoding="utf-8")))
    for page in pages
}
problems = []
for page in pages:
    html = page.read_text(encoding="utf-8")
    for ref in re.findall(r'(?:href|src)="([^"]+)"', html):
        if ref.startswith(("http://", "https://", "mailto:")):
            continue
        target, _, anchor = ref.partition("#")
        target = target or page.name
        if not (root / target).is_file():
            problems.append(f"{page.name}: missing file {target}")
        elif anchor and anchor not in ids.get(target, set()):
            problems.append(f"{page.name}: missing anchor {ref}")
for p in problems:
    print(p)
print(f"checked local links: {len(problems)} problem(s)")
sys.exit(1 if problems else 0)
