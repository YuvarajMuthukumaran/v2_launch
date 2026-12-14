"""Stamp the CSS and JS links in the HTML pages with a short hash of each file.

Run this after changing anything in css/ or js/, before committing:

    python3 tools/stamp.py

A changed file gets a new ?v= value, so browsers fetch the new copy straight
away instead of mixing a fresh page with an older stylesheet from their cache.
"""
import hashlib
import pathlib
import re

root = pathlib.Path(__file__).resolve().parent.parent
pages = [root / 'index.html', root / '404.html']
link = re.compile(r'(?P<pre>(?:href|src|data-src)=")(?P<path>/(?:css|js)/[\w.-]+\.(?:css|js))(?:\?v=[0-9a-f]+)?(?P<post>")')


def stamp(m):
    f = root / m.group('path').lstrip('/')
    v = hashlib.sha256(f.read_bytes()).hexdigest()[:10]
    return f"{m.group('pre')}{m.group('path')}?v={v}{m.group('post')}"


for page in pages:
    text = page.read_text()
    new = link.sub(stamp, text)
    if new != text:
        page.write_text(new)
    print(page.name, sorted(set(re.findall(r'/(?:css|js)/[\w.-]+\?v=[0-9a-f]+', new))))
