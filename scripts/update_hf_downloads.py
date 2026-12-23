#!/usr/bin/env python3
"""Fetch all-time Hugging Face download counts for every repo named in a
data-hf="..." attribute in index.html, and write them to data/hf-downloads.json.

To track a new item, add data-hf="models/<org>/<name> datasets/<org>/<name>"
to its pill in index.html. Several repos in one attribute are summed.
"""
import json
import re
import sys
import time
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
HTML = ROOT / "index.html"
OUT = ROOT / "data" / "hf-downloads.json"
API = "https://huggingface.co/api/{kind}/{repo}?expand[]=downloadsAllTime"


def fetch(kind, repo):
    req = urllib.request.Request(API.format(kind=kind, repo=repo),
                                 headers={"User-Agent": "gamma-site-downloads"})
    for attempt in range(3):
        try:
            with urllib.request.urlopen(req, timeout=30) as r:
                return int(json.load(r).get("downloadsAllTime") or 0)
        except Exception as e:  # network blip or rate limit: retry, then give up
            err = e
            time.sleep(2 * (attempt + 1))
    raise err


def main():
    repos = sorted({r for attr in re.findall(r'data-hf="([^"]+)"', HTML.read_text())
                    for r in attr.split()})
    old = json.loads(OUT.read_text())["repos"] if OUT.exists() else {}
    counts, failed = {}, []
    for ref in repos:
        kind, repo = ref.split("/", 1)
        try:
            counts[ref] = fetch(kind, repo)
        except Exception as e:
            failed.append(ref)
            print(f"warn: {ref}: {e}", file=sys.stderr)
            if ref in old:
                counts[ref] = old[ref]  # keep the last known count
            continue
        # HF all-time counts never go down; guard against a bad API response.
        counts[ref] = max(counts[ref], old.get(ref, 0))
        print(f"{counts[ref]:>10,}  {ref}")
    if failed and len(failed) == len(repos):
        sys.exit("every request failed; leaving the file unchanged")
    if counts == old:
        print("no change")
        return
    OUT.parent.mkdir(exist_ok=True)
    OUT.write_text(json.dumps({
        "updated": datetime.now(timezone.utc).strftime("%Y-%m-%d"),
        "repos": counts,
    }, indent=2) + "\n")


if __name__ == "__main__":
    main()
