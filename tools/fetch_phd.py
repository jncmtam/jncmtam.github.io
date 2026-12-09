#!/usr/bin/env python3
"""Collect quantum PhD openings from public job feeds into data/phd-positions.json.

    python tools/fetch_phd.py

Only feeds that are published for syndication and allowed by the site's robots.txt are read.
An opening is kept when its title names a PhD or doctoral post and a quantum topic, and its
employer is on the list of universities and institutes below (United States and Europe only).
A source that fails keeps the openings it gave last time, so one bad day does not empty the page.
Standard library only, so it runs before the site's own requirements are installed.
"""
import datetime as dt
import html
import json
import re
import sys
import time
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from email.utils import parsedate_to_datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "data" / "phd-positions.json"
UA = "QURA-LAB-site-feed/1.0 (+https://jncmtam.github.io/phd/)"
MAX_AGE_DAYS = 150

# Madgex boards: one query each, a few pages deep. The board name appears on the page.
MADGEX = [
    ("Times Higher Education Unijobs", "https://www.timeshighereducation.com/unijobs/jobsrss/"),
    ("Science Careers", "https://jobs.sciencecareers.org/jobsrss/"),
]
QUERIES = ["quantum", "qubit"]
PAGES = 3
# AcademicJobsOnline asks crawlers to wait five seconds between requests.
AJO = ("AcademicJobsOnline", "https://academicjobsonline.org/ajo?joblist-734-0-0-----rss--")
# University feeds: the employer is fixed, so every item belongs to that institution.
FIXED = [
    ("University of Cambridge", "https://www.jobs.cam.ac.uk/job/?format=rss"),
    ("KTH Royal Institute of Technology", "https://kth.varbi.com/en/what:rssfeed/"),
    ("Lund University", "https://lu.varbi.com/en/what:rssfeed/"),
    ("Uppsala University", "https://uu.varbi.com/en/what:rssfeed/"),
    ("Stockholm University", "https://su.varbi.com/en/what:rssfeed/"),
]

PHD = re.compile(r"\b(ph\.?\s?d|d\.?phil|doctoral|doctorate|studentships?|doktorand\w*|pre-?doctoral)\b", re.I)
NOT_PHD = re.compile(r"post-?\s?doc|post-?\s?doctoral|professor|lecturer|faculty|tenure|research (fellow|associate|assistant|scientist)"
                     r"|\b(scientist|engineer|technician|manager|director|editor|coordinator|administrator|officer)\b", re.I)
TOPIC = re.compile(r"quantum|qubit|qudit|kvant|quanten", re.I)
# Anything placed in Asia is left out, including overseas campuses of Western universities.
ASIA = re.compile(r"\b(china|chinese|hong kong|macau|taiwan|japan|korea|singapore|india|malaysia|thailand|vietnam|indonesia"
                  r"|philippines|pakistan|bangladesh|united arab emirates|abu dhabi|dubai|sharjah|qatar|doha|saudi|kuwait|bahrain"
                  r"|oman|israel|turkey|t[uü]rkiye|iran|kazakhstan|uzbekistan|ningbo|suzhou|kunshan|shenzhen|beijing|shanghai)\b"
                  r"|\((cn|hk|tw|jp|kr|sg|in|my|th|vn|id|ph|ae|qa|sa|il|tr)\)", re.I)

US, UK = "United States", "United Kingdom"
# (pattern, name shown, country). Patterns are matched against the employer's name.
INSTITUTIONS = [
    (r"massachusetts institute of technology|\bMIT\b", "MIT", US),
    (r"harvard", "Harvard University", US),
    (r"california institute of technology|\bcaltech\b", "Caltech", US),
    (r"stanford", "Stanford University", US),
    (r"uc berkeley|university of california,? berkeley|\bberkeley\b(?! lab| national)", "UC Berkeley", US),
    (r"\bUCLA\b|university of california,? los angeles", "UCLA", US),
    (r"santa barbara|\bUCSB\b", "UC Santa Barbara", US),
    (r"san diego|\bUCSD\b", "UC San Diego", US),
    (r"princeton", "Princeton University", US),
    (r"\byale\b", "Yale University", US),
    (r"columbia university", "Columbia University", US),
    (r"cornell", "Cornell University", US),
    (r"university of chicago|pritzker school of molecular", "University of Chicago", US),
    (r"northwestern university", "Northwestern University", US),
    (r"university of maryland|joint quantum institute|\bQuICS\b", "University of Maryland", US),
    (r"university of colorado|\bJILA\b", "University of Colorado Boulder", US),
    (r"university of washington", "University of Washington", US),
    (r"university of michigan", "University of Michigan", US),
    (r"urbana|university of illinois", "University of Illinois Urbana-Champaign", US),
    (r"wisconsin", "University of Wisconsin-Madison", US),
    (r"\bduke\b", "Duke University", US),
    (r"johns hopkins", "Johns Hopkins University", US),
    (r"carnegie mellon", "Carnegie Mellon University", US),
    (r"georgia (institute of technology|tech)", "Georgia Tech", US),
    (r"purdue", "Purdue University", US),
    (r"\brice university", "Rice University", US),
    (r"university of pennsylvania|\bupenn\b", "University of Pennsylvania", US),
    (r"brown university", "Brown University", US),
    (r"dartmouth", "Dartmouth College", US),
    (r"new york university|\bNYU\b", "New York University", US),
    (r"university of texas at austin|\bUT austin\b", "University of Texas at Austin", US),
    (r"university of oxford|\boxford\b", "University of Oxford", UK),
    (r"university of cambridge|\bcambridge\b(?!,? massachusetts)", "University of Cambridge", UK),
    (r"imperial college", "Imperial College London", UK),
    (r"university college london|\bUCL\b", "University College London", UK),
    (r"university of edinburgh", "University of Edinburgh", UK),
    (r"university of bristol", "University of Bristol", UK),
    (r"university of glasgow", "University of Glasgow", UK),
    (r"university of manchester", "University of Manchester", UK),
    (r"university of warwick", "University of Warwick", UK),
    (r"university of birmingham", "University of Birmingham", UK),
    (r"university of southampton", "University of Southampton", UK),
    (r"strathclyde", "University of Strathclyde", UK),
    (r"heriot-?watt", "Heriot-Watt University", UK),
    (r"st andrews", "University of St Andrews", UK),
    (r"durham university|university of durham", "Durham University", UK),
    (r"university of nottingham", "University of Nottingham", UK),
    (r"university of leeds", "University of Leeds", UK),
    (r"university of sheffield", "University of Sheffield", UK),
    (r"king'?s college london", "King's College London", UK),
    (r"university of sussex", "University of Sussex", UK),
    (r"eth z[uü]rich|\bETH\b|swiss federal institute of technology in z", "ETH Zurich", "Switzerland"),
    (r"\bEPFL\b|[ée]cole polytechnique f[ée]d[ée]rale de lausanne", "EPFL", "Switzerland"),
    (r"(university of|universit[äa]t) basel", "University of Basel", "Switzerland"),
    (r"(university of|universit[ée] de) gen[eè]v", "University of Geneva", "Switzerland"),
    (r"(university of|universit[äa]t) z[uü]rich", "University of Zurich", "Switzerland"),
    (r"paul scherrer", "Paul Scherrer Institute", "Switzerland"),
    (r"delft|qutech", "TU Delft / QuTech", "Netherlands"),
    (r"university of amsterdam|universiteit van amsterdam|qusoft|\bCWI\b", "University of Amsterdam / QuSoft", "Netherlands"),
    (r"leiden", "Leiden University", "Netherlands"),
    (r"eindhoven", "Eindhoven University of Technology", "Netherlands"),
    (r"twente", "University of Twente", "Netherlands"),
    (r"utrecht", "Utrecht University", "Netherlands"),
    (r"radboud", "Radboud University", "Netherlands"),
    (r"max[- ]planck", "Max Planck Society", "Germany"),
    (r"ludwig[- ]maximilian|\bLMU\b", "LMU Munich", "Germany"),
    (r"technical university of munich|technische universit[äa]t m[uü]nchen|\bTUM\b", "Technical University of Munich", "Germany"),
    (r"munich center for quantum|\bMCQST\b|munich quantum valley", "MCQST, Munich", "Germany"),
    (r"heidelberg", "Heidelberg University", "Germany"),
    (r"stuttgart", "University of Stuttgart", "Germany"),
    (r"university of bonn|universit[äa]t bonn", "University of Bonn", "Germany"),
    (r"mainz", "Johannes Gutenberg University Mainz", "Germany"),
    (r"freie universit[äa]t berlin|free university of berlin", "Freie Universität Berlin", "Germany"),
    (r"humboldt", "Humboldt University of Berlin", "Germany"),
    (r"technische universit[äa]t berlin|technical university of berlin|\bTU berlin\b", "TU Berlin", "Germany"),
    (r"karlsruhe|\bKIT\b", "Karlsruhe Institute of Technology", "Germany"),
    (r"j[uü]lich", "Forschungszentrum Jülich", "Germany"),
    (r"\bRWTH\b|aachen", "RWTH Aachen University", "Germany"),
    (r"university of hamburg|universit[äa]t hamburg", "University of Hamburg", "Germany"),
    (r"\bulm\b", "Ulm University", "Germany"),
    (r"freiburg", "University of Freiburg", "Germany"),
    (r"darmstadt", "TU Darmstadt", "Germany"),
    (r"\bTU dresden\b|technische universit[äa]t dresden", "TU Dresden", "Germany"),
    (r"hannover|hanover", "Leibniz University Hannover", "Germany"),
    (r"(university of|universit[äa]t zu) (cologne|k[öo]ln)", "University of Cologne", "Germany"),
    (r"saarland", "Saarland University", "Germany"),
    (r"innsbruck|\bIQOQI\b", "University of Innsbruck / IQOQI", "Austria"),
    (r"university of vienna|universit[äa]t wien", "University of Vienna", "Austria"),
    (r"\bTU wien\b|vienna university of technology|technische universit[äa]t wien", "TU Wien", "Austria"),
    (r"\bISTA\b|institute of science and technology austria", "ISTA", "Austria"),
    (r"paris-?saclay", "Université Paris-Saclay", "France"),
    (r"sorbonne", "Sorbonne Université", "France"),
    (r"[ée]cole normale sup[ée]rieure|\bENS\b|\bPSL\b", "ENS / PSL", "France"),
    (r"institut d'?optique", "Institut d'Optique", "France"),
    (r"[ée]cole polytechnique(?! f)", "École Polytechnique", "France"),
    (r"\bCNRS\b", "CNRS", "France"),
    (r"\bCEA\b", "CEA", "France"),
    (r"\binria\b", "Inria", "France"),
    (r"grenoble", "Université Grenoble Alpes", "France"),
    (r"coll[eè]ge de france", "Collège de France", "France"),
    (r"university of copenhagen|k[øo]benhavns universitet|niels bohr|\bNQCP\b", "University of Copenhagen", "Denmark"),
    (r"technical university of denmark|\bDTU\b", "DTU", "Denmark"),
    (r"aarhus", "Aarhus University", "Denmark"),
    (r"chalmers", "Chalmers University of Technology", "Sweden"),
    (r"\bKTH\b|royal institute of technology", "KTH Royal Institute of Technology", "Sweden"),
    (r"stockholm university", "Stockholm University", "Sweden"),
    (r"lund university|lunds universitet", "Lund University", "Sweden"),
    (r"uppsala", "Uppsala University", "Sweden"),
    (r"\baalto\b", "Aalto University", "Finland"),
    (r"university of helsinki|helsingin yliopisto", "University of Helsinki", "Finland"),
    (r"\bVTT\b", "VTT Technical Research Centre of Finland", "Finland"),
    (r"\bNTNU\b|norwegian university of science", "NTNU", "Norway"),
    (r"university of oslo|universitetet i oslo", "University of Oslo", "Norway"),
    (r"\bICFO\b|institute of photonic sciences", "ICFO", "Spain"),
    (r"universit(y of|at de) barcelona", "University of Barcelona", "Spain"),
    (r"aut[oó]noma de madrid", "Universidad Autónoma de Madrid", "Spain"),
    (r"\bCSIC\b", "CSIC", "Spain"),
    (r"scuola normale", "Scuola Normale Superiore", "Italy"),
    (r"padova|padua", "University of Padua", "Italy"),
    (r"firenze|florence", "University of Florence", "Italy"),
    (r"trento", "University of Trento", "Italy"),
    (r"politecnico di milano", "Politecnico di Milano", "Italy"),
    (r"sapienza", "Sapienza University of Rome", "Italy"),
    (r"\bSISSA\b", "SISSA", "Italy"),
    (r"\bKU leuven\b", "KU Leuven", "Belgium"),
    (r"universit[ée] libre de bruxelles|\bULB\b", "Université libre de Bruxelles", "Belgium"),
    (r"ghent university|universiteit gent", "Ghent University", "Belgium"),
    (r"trinity college dublin", "Trinity College Dublin", "Ireland"),
]
INSTITUTIONS = [(re.compile(p, re.I), n, c) for p, n, c in INSTITUTIONS]


def region(country):
    return "us" if country == US else "uk" if country == UK else "europe"


def fetch(url):
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "application/rss+xml, application/xml, text/xml"})
    with urllib.request.urlopen(req, timeout=40) as r:
        return ET.fromstring(r.read())


def clean(text):
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", text or ""))).strip()


def when(text):
    try:
        d = parsedate_to_datetime(text)
        return d.date().isoformat() if d else None
    except (TypeError, ValueError):
        pass
    m = re.match(r"(\d{4}-\d{2}-\d{2})", text or "")
    return m.group(1) if m else None


def employer(name):
    for rx, shown, country in INSTITUTIONS:
        if rx.search(name):
            return shown, country
    return None, None


def keep(title, place_text):
    return bool(PHD.search(title) and not NOT_PHD.search(title) and TOPIC.search(title) and not ASIA.search(place_text))


def madgex(board, base):
    out = []
    for q in QUERIES:
        for page in range(1, PAGES + 1):
            root = fetch(base + "?" + urllib.parse.urlencode({"keywords": q, "page": page}))
            items = root.findall("channel/item")
            for it in items:
                raw = clean(it.findtext("title"))
                org, _, title = raw.partition(":")
                title = title.strip() or raw
                desc = (it.findtext("description") or "").strip().splitlines()
                place = clean(desc[-1]) if desc else ""
                if not keep(title, org + " " + place):
                    continue
                shown, country = employer(org)
                if not shown:
                    continue
                out.append({"title": title, "org": shown, "country": country, "place": place,
                            "url": (it.findtext("link") or "").split("?")[0], "posted": when(it.findtext("pubDate")),
                            "deadline": None, "source": board})
            time.sleep(2)
            if len(items) < 20:
                break
    return out


def ajo(board, url):
    ns = {"r": "http://purl.org/rss/1.0/", "a": "https://academicjobsonline.org/ajo/ads.rss",
          "dc": "http://purl.org/dc/elements/1.1/"}
    out = []
    for it in fetch(url).findall("r:item", ns):
        title = clean(it.findtext("r:title", namespaces=ns))
        univ = clean(it.findtext("a:Univ", namespaces=ns))
        place = ", ".join(x for x in (clean(it.findtext("a:City", namespaces=ns)), clean(it.findtext("a:Country", namespaces=ns))) if x)
        if not keep(title, univ + " " + place):
            continue
        shown, country = employer(univ)
        if not shown:
            continue
        out.append({"title": title, "org": shown, "country": country, "place": place,
                    "url": (it.findtext("r:link", namespaces=ns) or "").replace("?rss", ""),
                    "posted": when(it.findtext("a:PostDate", namespaces=ns) or it.findtext("dc:date", namespaces=ns)),
                    "deadline": when(it.findtext("a:Deadline", namespaces=ns)), "source": board})
    return out


def fixed(org, url):
    shown, country = employer(org)
    out = []
    for it in fetch(url).findall("channel/item"):
        title = clean(it.findtext("title"))
        if not keep(title, ""):
            continue
        out.append({"title": title, "org": shown, "country": country, "place": "",
                    "url": it.findtext("link") or "", "posted": when(it.findtext("pubDate")),
                    "deadline": None, "source": org + " jobs"})
    return out


def main():
    today = dt.date.today()
    old = {}
    if OUT.exists():
        try:
            old = json.loads(OUT.read_text(encoding="utf-8"))
        except ValueError:
            old = {}
    old_items = old.get("items", [])
    jobs = [(name, lambda n=name, u=url: madgex(n, u)) for name, url in MADGEX]
    jobs.append((AJO[0], lambda: ajo(*AJO)))
    jobs += [(org + " jobs", lambda o=org, u=url: fixed(o, u)) for org, url in FIXED]

    items, report, worked = [], [], 0
    for name, run in jobs:
        try:
            got = run()
            worked += 1
            report.append({"name": name, "ok": True, "count": len(got)})
        except Exception as e:  # a broken feed must not stop the others
            got = [x for x in old_items if x.get("source") == name]
            report.append({"name": name, "ok": False, "count": len(got)})
            print(f"  {name}: {type(e).__name__}: {e}", file=sys.stderr)
        items += got
        time.sleep(5 if name == AJO[0] else 1)

    if not worked:
        print("No feed could be read; keeping the previous file.")
        return
    seen, fresh = set(), []
    for x in sorted(items, key=lambda x: x.get("posted") or "", reverse=True):
        key = (x["title"].lower(), x["org"])
        posted = x.get("posted")
        if key in seen or not x["url"]:
            continue
        if posted and (today - dt.date.fromisoformat(posted)).days > MAX_AGE_DAYS:
            continue
        if x.get("deadline") and dt.date.fromisoformat(x["deadline"]) < today:
            continue
        seen.add(key)
        x["region"] = region(x["country"])
        if re.search(r"\b(doktorand|inom|med inriktning)\b", x["title"], re.I):
            x["lang"] = "sv"
        fresh.append(x)
    data = {"fetched": dt.datetime.now(dt.timezone.utc).replace(microsecond=0).isoformat(), "sources": report, "items": fresh}
    OUT.parent.mkdir(exist_ok=True)
    OUT.write_text(json.dumps(data, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(f"Kept {len(fresh)} opening(s) from {worked}/{len(jobs)} feed(s) into {OUT.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
