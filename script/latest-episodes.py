#!/usr/bin/env python3
"""Print each podcast's newest recent episode, for script/publish-due-posts.

Usage: latest-episodes.py NOW_EPOCH WINDOW_HOURS FEED_URL...

For each feed, finds the newest episode (by pubDate, as src/lib/podcasts.ts sorts
them) and prints one tab-separated line: link, pubDate as epoch, title. Episodes
dated in the future or before the window are left out, so a show with nothing new
prints nothing. A feed that can't be fetched or parsed prints a WARN line to stderr
and is skipped: the caller then doesn't start a build for it.
"""
import sys
import urllib.request
import xml.etree.ElementTree as ET
from email.utils import parsedate_to_datetime


def newest(feed_url):
    req = urllib.request.Request(feed_url, headers={"User-Agent": "jeffkeltner.com episode check"})
    with urllib.request.urlopen(req, timeout=20) as res:
        root = ET.fromstring(res.read())
    best = None
    for item in root.iter("item"):
        title = (item.findtext("title") or "").strip()
        link = (item.findtext("link") or "").strip()
        try:
            ts = parsedate_to_datetime((item.findtext("pubDate") or "").strip()).timestamp()
        except (TypeError, ValueError):
            continue
        if title and link and (best is None or ts > best[1]):
            best = (link, ts, title)
    return best


def main():
    now, window_hours, feeds = float(sys.argv[1]), float(sys.argv[2]), sys.argv[3:]
    start = now - window_hours * 3600
    for feed in feeds:
        try:
            ep = newest(feed)
        except Exception as e:  # network, HTTP or XML error: skip this feed
            print(f"WARN: feed unavailable ({feed}): {e}", file=sys.stderr)
            continue
        if ep and start <= ep[1] <= now:
            link, ts, title = ep
            print(f"{link}\t{int(ts)}\t{' '.join(title.split())}")


if __name__ == "__main__":
    main()
