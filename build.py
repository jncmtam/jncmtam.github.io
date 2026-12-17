#!/usr/bin/env python3
"""QURA LAB site builder.

    python build.py                 build the site into _site/
    python build.py serve           build, then preview at http://localhost:8000
    python build.py new "Title"     start a new post in posts/
    python build.py lesson C02      start a lesson from the syllabus in learn/course.yml
    python build.py --drafts        also build posts marked draft: true
    python build.py --url URL       full site address (set automatically on GitHub)
"""
import datetime as dt
import functools
import hashlib
import http.server
import json
import re
import shutil
import socketserver
import sys
import unicodedata
from email.utils import format_datetime
from html import escape, unescape
from pathlib import Path
from urllib.parse import urlparse

import markdown
import yaml
from jinja2 import Environment, FileSystemLoader, select_autoescape

ROOT = Path(__file__).resolve().parent
OUT = ROOT / "_site"
POSTS = ROOT / "posts"
PAGES = ROOT / "pages"
STATIC = ROOT / "static"
TEMPLATES = ROOT / "templates"
LEARN = ROOT / "learn"
MONTHS = ["January", "February", "March", "April", "May", "June", "July",
          "August", "September", "October", "November", "December"]


# ---------- helpers ----------

def slugify(text):
    text = str(text).replace("đ", "d").replace("Đ", "D")
    text = unicodedata.normalize("NFKD", text).encode("ascii", "ignore").decode()
    text = re.sub(r"[^\w\s-]", "", text.lower())
    return re.sub(r"[\s_-]+", "-", text).strip("-") or "item"


def read_source(path):
    """Split a Markdown file into (front matter dict, body)."""
    raw = path.read_text(encoding="utf-8")
    if raw.startswith("---"):
        parts = raw.split("\n---", 1)
        if len(parts) == 2:
            meta = yaml.safe_load(parts[0][3:]) or {}
            return meta, parts[1].lstrip("-").lstrip("\n")
    return {}, raw


def to_date(value):
    if isinstance(value, dt.datetime):
        return value.date()
    if isinstance(value, dt.date):
        return value
    return dt.date.fromisoformat(str(value))


def fdate(d):
    return f"{d.day} {MONTHS[d.month - 1]} {d.year}"


def plain_text(html):
    text = re.sub(r"<(script|style)[\s\S]*?</\1>", " ", html)
    text = re.sub(r"<[^>]+>", " ", text)
    return re.sub(r"\s+", " ", unescape(text)).strip()


MATH_BLOCK = re.compile(r"\$\$([\s\S]+?)\$\$")
MATH_INLINE = re.compile(r"(?<![\\$\w])\$(?=\S)([^\n$]*?\S)\$(?![\w$])")
BLOCK_OPEN = re.compile(r"^:::\s*([a-z]+)(?:\s+(.+?))?\s*$")
BLOCKS = {"definition": "Definition", "result": "Key result", "example": "Worked example",
          "pitfall": "Pitfall", "try": "Try it", "lab": "In the lab", "exercise": "Exercise",
          "aside": "Aside", "solution": "Solution", "refresher": "Refresher"}
FOLDED = {"solution", "refresher"}
SEARCHABLE = {"definition", "result", "example", "pitfall", "lab", "aside"}


def protect_math(text):
    """Swap $...$ and $$...$$ for tokens so Markdown leaves the TeX alone."""
    store = []

    def keep(display):
        def swap(m):
            store.append((m.group(1).strip(), display))
            return f"MATHTOKEN{len(store) - 1}X"
        return swap
    text = MATH_BLOCK.sub(keep(True), text)
    return MATH_INLINE.sub(keep(False), text), store


def restore_math(html, store):
    def put(i, block=False):
        tex, display = store[int(i)]
        tag = "div" if block else "span"
        return f'<{tag} class="math{" display" if display else ""}">{escape(tex, quote=False)}</{tag}>'
    html = re.sub(r"<p>\s*MATHTOKEN(\d+)X\s*</p>", lambda m: put(m.group(1), True), html)
    return re.sub(r"MATHTOKEN(\d+)X", lambda m: put(m.group(1)), html)


def inline_md(text):
    """One line of Markdown (with math) as inline HTML."""
    text, store = protect_math(str(text))
    html = markdown.markdown(text, extensions=["smarty"])
    html = re.sub(r"^<p>|</p>$", "", html.strip())
    return restore_math(html, store)


def expand_blocks(text, src="lesson", boxes=None):
    """Turn ::: kind Title ... ::: fences into styled boxes. Solutions and refreshers fold.
    Titled boxes get an id, and are listed in boxes (when given) so search can link to them."""
    out, stack, used = [], [], set()
    for n, line in enumerate(text.split("\n"), 1):
        m = BLOCK_OPEN.match(line)
        if m and m.group(1) in BLOCKS:
            kind, title = m.group(1), m.group(2)
            head, ident = f'<span class="box-k">{BLOCKS[kind]}</span>', ""
            if title:
                head += f' <span class="box-t">{inline_md(title)}</span>'
                base_id = "b-" + slugify(plain_text(inline_md(title)))
                box_id, k = base_id, 2
                while box_id in used:
                    box_id, k = f"{base_id}-{k}", k + 1
                used.add(box_id)
                ident = f' id="{box_id}"'
                if boxes is not None and kind in SEARCHABLE:
                    boxes.append({"id": box_id, "name": plain_text(inline_md(title)), "kind": BLOCKS[kind]})
            if kind in FOLDED:
                out += ["", f'<details class="box {kind}"{ident} markdown="1">', f"<summary>{head}</summary>", ""]
                stack.append("</details>")
            else:
                out += ["", f'<div class="box {kind}"{ident} markdown="1">', f'<p class="box-h">{head}</p>', ""]
                stack.append("</div>")
        elif line.strip() == ":::":
            if not stack:
                sys.exit(f"{src}, line {n}: ::: closes a block that was never opened")
            out += ["", stack.pop(), ""]
        else:
            out.append(line)
    if stack:
        sys.exit(f"{src}: a ::: block is never closed")
    return "\n".join(out)


def render_markdown(body, math=False, src="", boxes=None):
    store = []
    if math:
        body, store = protect_math(body)
        body = expand_blocks(body, src, boxes)
    md = markdown.Markdown(
        extensions=["extra", "toc", "sane_lists", "smarty"],
        extension_configs={"toc": {"toc_depth": "2-2"}},
    )
    html = md.convert(body)
    html = html.replace("<table>", '<div class="table-wrap"><table>').replace("</table>", "</table></div>")
    toc = [{"id": t["id"], "name": unescape(restore_math(t["name"], store) if math else t["name"])} for t in md.toc_tokens]
    if math:
        html = restore_math(html, store)
        toc = [{**t, "name": plain_text(t["name"])} for t in toc]
    return html, toc


# ---------- content ----------

def load_site(url_override=None, serve=False):
    site = yaml.safe_load((ROOT / "site.yml").read_text(encoding="utf-8"))
    site.setdefault("url", "")
    site.setdefault("baseurl", "")
    if url_override:
        parsed = urlparse(url_override)
        site["url"] = f"{parsed.scheme}://{parsed.netloc}"
        site["baseurl"] = parsed.path.rstrip("/")
    if serve:
        site["url"], site["baseurl"] = "http://localhost:8000", ""
    site["baseurl"] = site["baseurl"].rstrip("/")
    site["year"] = dt.date.today().year
    return site


def load_posts(site, drafts=False):
    posts = []
    sources = sorted(POSTS.glob("*/index.md")) + sorted(POSTS.glob("*.md"))
    for src in sources:
        meta, body = read_source(src)
        if meta.get("draft") and not drafts:
            continue
        folder = src.parent if src.name == "index.md" else None
        stem = folder.name if folder else src.stem
        slug = meta.get("slug") or re.sub(r"^\d{4}-\d{2}-\d{2}-", "", stem)
        if "title" not in meta or "date" not in meta:
            sys.exit(f"{src}: every post needs a title and a date")
        html, toc = render_markdown(body)
        text = plain_text(html)
        topic = meta.get("topic") or "Uncategorised"
        tags = meta.get("tags") or []
        if isinstance(tags, str):
            tags = [t.strip() for t in tags.split(",") if t.strip()]
        post = {
            "title": meta["title"],
            "dek": meta.get("dek", ""),
            "date": to_date(meta["date"]),
            "updated": to_date(meta["updated"]) if meta.get("updated") else None,
            "author": meta.get("author") or site.get("author", ""),
            "topic": {"name": topic, "slug": slugify(topic)},
            "tags": [{"name": t, "slug": slugify(t)} for t in tags],
            "featured": bool(meta.get("featured")),
            "draft": bool(meta.get("draft")),
            "slug": slug,
            "url": f"/posts/{slug}/",
            "image": meta.get("image"),
            "cover": meta.get("cover"),
            "cover_light": meta.get("cover_light"),
            "scripts": meta.get("scripts") or [],
            "styles": meta.get("styles") or [],
            "content": html,
            "toc": toc if len(toc) > 2 else [],
            "minutes": max(1, round(len(text.split()) / 230)),
            "excerpt": text[:600],
            "folder": folder,
        }
        posts.append(post)
    posts.sort(key=lambda p: (p["date"], p["title"]), reverse=True)
    for i, p in enumerate(posts):
        p["newer"] = posts[i - 1] if i > 0 else None
        p["older"] = posts[i + 1] if i + 1 < len(posts) else None
    for p in posts:
        mine = {t["slug"] for t in p["tags"]}
        scored = []
        for q in posts:
            if q is p:
                continue
            score = 2 * len(mine & {t["slug"] for t in q["tags"]}) + (q["topic"]["slug"] == p["topic"]["slug"])
            if score:
                scored.append((score, q["date"], q))
        scored.sort(key=lambda s: (s[0], s[1]), reverse=True)
        p["related"] = [s[2] for s in scored[:3]]
    return posts


def group_topics(site, posts):
    topics = {}
    for t in site.get("topics", []):
        slug = t.get("slug") or slugify(t["name"])
        topics[slug] = {"name": t["name"], "slug": slug, "description": t.get("description", ""), "posts": []}
    for p in posts:
        t = topics.setdefault(p["topic"]["slug"], {**p["topic"], "description": "", "posts": []})
        t["posts"].append(p)
    return list(topics.values())


def group_tags(posts):
    tags = {}
    for p in posts:
        for t in p["tags"]:
            tags.setdefault(t["slug"], {**t, "posts": []})["posts"].append(p)
    return sorted(tags.values(), key=lambda t: (-len(t["posts"]), t["name"].lower()))


# ---------- learn ----------

LEVELS = {"L0": "Foundation", "L1": "Core", "L2": "Advanced", "L3": "Research"}


def load_learn(posts, drafts=False):
    """Read learn/course.yml (the full syllabus) and every written lesson in learn/*/*/index.md."""
    if not (LEARN / "course.yml").exists():
        return None
    course = yaml.safe_load((LEARN / "course.yml").read_text(encoding="utf-8"))
    refs = yaml.safe_load((LEARN / "references.yml").read_text(encoding="utf-8")) or {}
    post_by_slug = {p["slug"]: p for p in posts}

    written = {}
    for src in sorted(LEARN.glob("*/*/index.md")):
        meta, body = read_source(src)
        if "id" not in meta:
            sys.exit(f"{src}: a lesson needs an id that matches learn/course.yml")
        if meta.get("draft") and not drafts:
            continue
        written[meta["id"]] = (src, meta, body)

    lessons = []
    for part in course["parts"]:
        part["slug"] = f"part-{part['num']}"
        items = []
        for i, entry in enumerate(part["lessons"], 1):
            les = {"id": entry["id"], "title": entry["title"], "level": entry.get("level", "L1"),
                   "minutes": entry.get("minutes"), "num": f"{part['num']}.{i}", "part": part, "url": None}
            if les["id"] in written:
                src, meta, body = written.pop(les["id"])
                boxes = []
                html, toc = render_markdown(body, math=True, src=str(src), boxes=boxes)
                slug = meta.get("slug") or slugify(meta.get("title", les["title"]))
                reading = []
                for r in meta.get("reading") or []:
                    if r["ref"] not in refs:
                        sys.exit(f"{src}: reading ref '{r['ref']}' is missing from learn/references.yml")
                    reading.append({**refs[r["ref"]], **r, "why": inline_md(r.get("why", ""))})
                quiz = []
                for q in meta.get("quiz") or []:
                    quiz.append({"q": inline_md(q["q"]), "options": [inline_md(o) for o in q["options"]],
                                 "answer": int(q["answer"]), "why": inline_md(q.get("why", ""))})
                les.update({k: v for k, v in meta.items() if k not in ("quiz", "reading")})
                les.update({
                    "url": f"/learn/{slug}/", "slug": slug, "content": html, "toc": toc, "folder": src.parent,
                    "headline": meta.get("headline") or [],
                    "objectives": [inline_md(o) for o in meta.get("objectives") or []],
                    "before": inline_md(meta["before"]) if meta.get("before") else "",
                    "reading": reading, "quiz": quiz,
                    "date": to_date(meta["date"]) if meta.get("date") else None,
                    "updated": to_date(meta["updated"]) if meta.get("updated") else None,
                    "draft": bool(meta.get("draft")),
                    "posts": [post_by_slug[s] for s in meta.get("posts") or [] if s in post_by_slug],
                    "styles": meta.get("styles") or [], "scripts": meta.get("scripts") or [],
                    "text": plain_text(html)[:600],
                    "sections": [[t["name"], "#" + t["id"]] for t in toc]
                                + [[f'{x["kind"]}: {x["name"]}', "#" + x["id"]] for x in boxes],
                })
            les["level_name"] = LEVELS.get(les["level"], les["level"])
            items.append(les)
            lessons.append(les)
        part["items"] = items
        part["live"] = sum(1 for x in items if x["url"])
    if written:
        sys.exit(f"Lessons not listed in learn/course.yml: {', '.join(written)}")

    by_id = {x["id"]: x for x in lessons}
    for i, les in enumerate(lessons):
        les["prev"] = lessons[i - 1] if i > 0 else None
        les["next"] = lessons[i + 1] if i + 1 < len(lessons) else None
        if les["url"]:
            missing = [p for p in les.get("prereqs") or [] if p not in by_id]
            if missing:
                sys.exit(f"{les['id']}: unknown prerequisite {', '.join(missing)}")
            les["prereq_items"] = [by_id[p] for p in les.get("prereqs") or []]
    for path in course.get("paths", []):
        path["items"] = [by_id[x] for x in path["lessons"]]
        path["minutes"] = sum(x.get("minutes") or 0 for x in path["items"])
        path["live"] = [x for x in path["items"] if x["url"]]
        path["live_minutes"] = sum(x.get("minutes") or 0 for x in path["live"])
    course["lessons"] = lessons
    course["live"] = [x for x in lessons if x["url"]]
    course["start"] = next((x for x in course["live"] if x["id"] == course.get("start")), course["live"][0] if course["live"] else None)
    course["map"] = load_map(course, by_id)
    return course


def load_phd():
    """Funded PhD routes (data/phd.yml, checked by hand) and openings from job feeds
    (data/phd-positions.json, refreshed by tools/fetch_phd.py before each build on GitHub)."""
    src = ROOT / "data" / "phd.yml"
    if not src.exists():
        return None
    phd = yaml.safe_load(src.read_text(encoding="utf-8"))
    today = dt.date.today()
    names = {"us": "United States", "uk": "United Kingdom", "europe": "Europe"}
    kinds = {"programme": "PhD programme", "scholarship": "Scholarship", "positions": "Positions"}
    for it in phd["items"]:
        dates = sorted(to_date(d) for d in it.get("deadlines") or [])
        nxt = next((d for d in dates if d >= today), None)
        it["dates"] = [d.isoformat() for d in dates]
        it["next"] = nxt
        it["region_name"] = names[it["region"]]
        it["kind_name"] = kinds[it["kind"]]
        if it.get("rolling"):
            it["status"], it["state"], rank = "Openings through the year", "rolling", (2, "")
        elif not dates:
            it["status"], it["state"], rank = "See the official page for dates", "check", (2, "")
        elif nxt is None:
            it["status"], it["state"], rank = f"Closed for {phd['cycle'].lower()}", "closed", (3, "")
        else:
            days = (nxt - today).days
            soon = "today" if days == 0 else "tomorrow" if days == 1 else f"in {days} days"
            it["status"] = f"Closes {soon}" if days <= 21 else f"Next deadline {nxt.day} {MONTHS[nxt.month - 1][:3]} {nxt.year}"
            it["state"], rank = ("soon" if days <= 21 else "open"), (1, nxt.isoformat())
        it["rank"] = rank
        if not it.get("deadline_note") and dates:
            it["deadline_text"] = " or ".join(fdate(d) for d in dates) + (f", {it['time']}" if it.get("time") else "")
        else:
            it["deadline_text"] = it.get("deadline_note", "")
    phd["items"].sort(key=lambda x: x["rank"])
    phd["checked"] = to_date(phd["checked"])
    feed = ROOT / "data" / "phd-positions.json"
    phd["feed"] = json.loads(feed.read_text(encoding="utf-8")) if feed.exists() else {"items": [], "sources": []}
    for x in phd["feed"]["items"]:
        x["region_name"] = names[x["region"]]
        x["posted_text"] = fdate(to_date(x["posted"])) if x.get("posted") else ""
        x["deadline_text"] = fdate(to_date(x["deadline"])) if x.get("deadline") else ""
    if phd["feed"].get("fetched"):
        f = dt.datetime.fromisoformat(phd["feed"]["fetched"])
        phd["feed"]["fetched_text"] = fdate(f.date())
    return phd


def load_map(course, by_id):
    """The data for the course map on the Learn page, from learn/map.yml and the lessons themselves."""
    src = LEARN / "map.yml"
    if not src.exists():
        return None
    data = yaml.safe_load(src.read_text(encoding="utf-8")) or {}
    entries = data.get("lessons") or {}
    unknown = [k for k in entries if k not in by_id]
    if unknown:
        sys.exit(f"learn/map.yml: unknown lesson {', '.join(unknown)}")
    lessons = {}
    for les in course["lessons"]:
        entry = entries.get(les["id"]) or {}
        needs = les.get("prereqs") if les["url"] else entry.get("needs")
        needs = list(needs or [])
        bad = [p for p in needs if p not in by_id]
        if bad:
            sys.exit(f"learn/map.yml: {les['id']} needs unknown lesson {', '.join(bad)}")
        anchors = {t["id"] for t in les.get("toc") or []}
        concepts = []
        for c in entry.get("concepts") or []:
            name, _, anchor = str(c).partition("#")
            if anchor:
                if not les["url"]:
                    sys.exit(f"learn/map.yml: {les['id']} is not written yet, so '{c}' cannot point at a section")
                if anchor not in anchors:
                    sys.exit(f"learn/map.yml: {les['id']} has no section #{anchor}")
            concepts.append([name.strip(), f"#{anchor}" if anchor else ""])
        lessons[les["id"]] = {
            "num": les["num"], "title": les["title"], "part": les["part"]["num"],
            "level": les["level_name"], "minutes": les.get("minutes"), "url": les["url"],
            "needs": needs, "concepts": concepts, "keywords": les.get("keywords") or [],
        }
    links = []
    for row in data.get("links") or []:
        a, b, says = row
        if a not in by_id or b not in by_id:
            sys.exit(f"learn/map.yml: link {row} names an unknown lesson")
        links.append([a, b, says])
    return {
        "parts": [{"num": p["num"], "title": p["title"], "summary": p["summary"], "slug": p["slug"],
                   "lessons": [x["id"] for x in p["items"]]} for p in course["parts"]],
        "lessons": lessons,
        "links": links,
        "paths": [{"name": p["name"], "who": p["who"], "lessons": p["lessons"]} for p in course.get("paths", [])],
    }


# ---------- output ----------

def load_glossary(learn):
    """Read learn/glossary.yml: terms sorted A to Z and grouped by letter, and the notation table.
    Every term points at a published lesson, and at an anchor inside it when one is given."""
    src = LEARN / "glossary.yml"
    if not learn or not src.exists():
        return None
    data = yaml.safe_load(src.read_text(encoding="utf-8")) or {}
    by_id = {x["id"]: x for x in learn["lessons"]}

    def where(entry, label):
        les = by_id.get(entry.get("lesson"))
        if not les:
            sys.exit(f"learn/glossary.yml: '{label}' names unknown lesson {entry.get('lesson')}")
        if not les["url"]:
            return None
        at = entry.get("at")
        if at and f'id="{at}"' not in les["content"]:
            sys.exit(f"learn/glossary.yml: '{label}' points at #{at}, which lesson {les['id']} does not have")
        return {"num": les["num"], "title": les["title"], "url": les["url"] + (f"#{at}" if at else "")}

    terms, seen = [], set()
    for t in data.get("terms") or []:
        ident = "t-" + slugify(t["term"])
        if ident in seen:
            sys.exit(f"learn/glossary.yml: '{t['term']}' is listed twice")
        seen.add(ident)
        lesson = where(t, t["term"])
        if not lesson:
            continue
        html = inline_md(t["def"].strip())
        terms.append({"term": t["term"], "id": ident, "vi": t.get("vi", ""), "def": html,
                      "text": plain_text(html), "also": t.get("also") or [], "lesson": lesson})
    key = lambda t: slugify(t["term"]).lstrip("-")
    terms.sort(key=key)
    groups = {}
    for t in terms:
        letter = key(t)[:1].upper()
        groups.setdefault(letter if letter.isalpha() else "#", []).append(t)
    notation = []
    for n in data.get("notation") or []:
        lesson = where(n, n["sym"])
        if lesson:
            notation.append({"sym": n["sym"], "say": inline_md(n["say"]), "lesson": lesson})
    return {"terms": terms, "groups": sorted(groups.items()), "notation": notation}


def build(url_override=None, drafts=False, serve=False):
    site = load_site(url_override, serve)
    posts = load_posts(site, drafts)
    topics = group_topics(site, posts)
    tags = group_tags(posts)
    learn = load_learn(posts, drafts)
    glossary = load_glossary(learn)
    if learn:
        learn["glossary"] = glossary
    phd = load_phd()
    base = site["baseurl"]

    env = Environment(loader=FileSystemLoader(TEMPLATES), autoescape=select_autoescape(["html", "xml"]),
                      trim_blocks=True, lstrip_blocks=True)
    env.filters["fdate"] = fdate
    env.filters["iso"] = lambda d: d.isoformat()
    env.filters["rfc822"] = lambda d: format_datetime(dt.datetime(d.year, d.month, d.day, 8, tzinfo=dt.timezone.utc))
    env.filters["inline"] = inline_md
    # Every static file gets a content hash, so a changed CSS or JS file gets a new URL
    # and browsers never pair fresh HTML with a stale cached asset.
    ver = {f.relative_to(STATIC).as_posix(): hashlib.sha1(f.read_bytes()).hexdigest()[:10]
           for f in STATIC.rglob("*") if f.is_file()}

    def asset(path):
        v = ver.get(path.removeprefix("/assets/"))
        return base + path + (f"?v={v}" if v else "")

    # Import map for the learn modules: relative imports between them (widgets, qsim)
    # resolve to versioned URLs too.
    modmap = {"imports": {base + "/assets/" + r: asset("/assets/" + r)
                          for r in sorted(ver) if r.startswith("learn/") and r.endswith(".js")}}
    env.globals.update(site=site, topics=topics, tags=tags, posts=posts, learn=learn, phd=phd,
                       u=lambda path="/": base + path, asset=asset, modmap=modmap,
                       abs=lambda path="/": site["url"] + base + path)

    if OUT.exists():
        shutil.rmtree(OUT)
    OUT.mkdir()
    shutil.copytree(STATIC, OUT / "assets")

    def write(path, template, **ctx):
        target = OUT / path.lstrip("/")
        if path.endswith("/"):
            target = target / "index.html"
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(env.get_template(template).render(path=path, **ctx), encoding="utf-8")

    featured = next((p for p in posts if p["featured"]), posts[0] if posts else None)
    rest = [p for p in posts if p is not featured]
    write("/", "home.html", featured=featured, latest=rest[: site.get("home_posts", 12)], more=len(rest) > site.get("home_posts", 12))

    for p in posts:
        write(p["url"], "post.html", post=p)
        if p["folder"]:
            for f in p["folder"].iterdir():
                if f.name != "index.md" and not f.name.startswith("."):
                    dest = OUT / p["url"].strip("/") / f.name
                    (shutil.copytree if f.is_dir() else shutil.copy2)(f, dest)

    if learn:
        write("/learn/", "learn.html", title=learn["title"])
        if glossary:
            write("/learn/glossary/", "glossary.html", title="Glossary")
        for les in learn["live"]:
            write(les["url"], "lesson.html", lesson=les)
            for f in les["folder"].iterdir():
                if f.name != "index.md" and not f.name.startswith("."):
                    dest = OUT / les["url"].strip("/") / f.name
                    (shutil.copytree if f.is_dir() else shutil.copy2)(f, dest)

    if phd:
        write("/phd/", "phd.html", title=phd["title"])

    write("/topics/", "topics.html", title="Topics")
    for t in topics:
        write(f"/topics/{t['slug']}/", "list.html", title=t["name"], kind="Topic", intro=t["description"], items=t["posts"])
    write("/tags/", "tags.html", title="Tags")
    for t in tags:
        write(f"/tags/{t['slug']}/", "list.html", title=t["name"], kind="Tag", intro="", items=t["posts"])

    years = {}
    for p in posts:
        years.setdefault(p["date"].year, []).append(p)
    write("/archive/", "archive.html", title="Archive", years=sorted(years.items(), reverse=True))
    write("/search/", "search.html", title="Search")
    write("/404.html", "404.html", title="Page not found")

    for src in sorted(PAGES.glob("*.md")):
        meta, body = read_source(src)
        html, _ = render_markdown(body)
        write(f"/{src.stem}/", "page.html", title=meta.get("title", src.stem.title()), dek=meta.get("dek", ""), content=html)

    index = [{"title": p["title"], "dek": p["dek"], "url": base + p["url"], "date": p["date"].isoformat(),
              "dateText": fdate(p["date"]), "topic": p["topic"]["name"], "tags": [t["name"] for t in p["tags"]],
              "text": p["excerpt"], "kind": "post"} for p in posts]
    if learn:
        index += [{"title": f"{x['num']} {x['title']}", "dek": x.get("dek", ""), "url": base + x["url"],
                   "date": "", "dateText": f"Lesson {x['num']}", "topic": "Learn", "tags": [],
                   "text": x["text"], "sections": x.get("sections", []),
                   "keywords": x.get("keywords") or [], "kind": "lesson"}
                  for x in learn["live"] if not x["draft"]]
    if learn and glossary:
        index += [{"title": t["term"], "dek": t["text"], "url": base + "/learn/glossary/#" + t["id"],
                   "date": "", "dateText": "Glossary", "topic": "Glossary", "tags": [],
                   "text": t["vi"], "keywords": t["also"], "kind": "term"} for t in glossary["terms"]]
    (OUT / "search.json").write_text(json.dumps(index, ensure_ascii=False), encoding="utf-8")
    write("/feed.xml", "feed.xml")
    write("/sitemap.xml", "sitemap.xml")
    (OUT / "robots.txt").write_text(f"User-agent: *\nAllow: /\nSitemap: {site['url']}{base}/sitemap.xml\n")
    (OUT / ".nojekyll").write_text("")
    lessons = f", {len(learn['live'])} lesson(s)" if learn else ""
    print(f"Built {len(posts)} post(s){lessons}, {len(topics)} topic(s), {len(tags)} tag(s) into {OUT.name}/")


def serve():
    build(serve=True, drafts=True)
    handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(OUT))
    socketserver.TCPServer.allow_reuse_address = True
    with socketserver.TCPServer(("127.0.0.1", 8000), handler) as httpd:
        print("Preview at http://localhost:8000  (Ctrl+C to stop)")
        httpd.serve_forever()


def new_post(title):
    today = dt.date.today()
    folder = POSTS / f"{today.isoformat()}-{slugify(title)}"
    if folder.exists():
        sys.exit(f"{folder.name} already exists")
    folder.mkdir(parents=True)
    title_yaml = title.replace('"', '\\"')
    (folder / "index.md").write_text(f"""---
title: "{title_yaml}"
dek: "One or two sentences that say what the reader will learn."
date: {today.isoformat()}
topic: Explainers
tags: [quantum computing]
draft: true
---

Write the post here in Markdown. Use ## for section headings.

## Sources

1. [Source title](https://example.com)
""", encoding="utf-8")
    print(f"Created posts/{folder.name}/index.md (draft: true until you remove that line)")


def new_lesson(lesson_id):
    course = yaml.safe_load((LEARN / "course.yml").read_text(encoding="utf-8"))
    for part in course["parts"]:
        for entry in part["lessons"]:
            if entry["id"] == lesson_id:
                folder = LEARN / part["folder"] / f"{lesson_id}-{slugify(entry['title'])}"
                if folder.exists():
                    sys.exit(f"{folder.relative_to(ROOT)} already exists")
                folder.mkdir(parents=True)
                (folder / "index.md").write_text(f"""---
id: {lesson_id}
title: "{entry['title']}"
headline: ["The expectation, in one short sentence.", "The turn, in one short sentence."]
dek: "Two sentences: the phenomenon this lesson starts from, and what the learner will be able to do."
level: {entry.get('level', 'L1')}
minutes: {entry.get('minutes', 45)}
prereqs: []
objectives:
  - First thing the learner can do after this lesson
reading: []
quiz: []
date: {dt.date.today().isoformat()}
draft: true
---

Open with a real phenomenon or puzzle, then build the idea it needs.

## A heading that states what this section shows

::: definition Name
Text with inline math $\\ket{{0}}$ and display math:

$$ \\ket{{\\psi}} = \\alpha\\ket{{0}} + \\beta\\ket{{1}} $$
:::

## Exercises

::: exercise Warm-up
Question.

::: solution
Answer.
:::
:::
""", encoding="utf-8")
                print(f"Created {folder.relative_to(ROOT)}/index.md (draft: true until you remove that line)")
                return
    sys.exit(f"{lesson_id} is not in learn/course.yml")


if __name__ == "__main__":
    args = sys.argv[1:]
    if args[:1] == ["lesson"] and len(args) > 1:
        new_lesson(args[1].upper())
    elif args[:1] == ["new"]:
        new_post(" ".join(args[1:]) or "Untitled")
    elif args[:1] == ["serve"]:
        serve()
    else:
        url = args[args.index("--url") + 1] if "--url" in args else None
        build(url_override=url, drafts="--drafts" in args)
