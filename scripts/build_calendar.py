#!/usr/bin/env python3
"""Build calendar.ics (all activities) and assets/ics/<activity>.ics from assets/data/events.json.
Run after editing events.json:  python3 scripts/build_calendar.py"""
import json, os, datetime
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE = "https://www.restlessreckless.com"
data = json.load(open(os.path.join(ROOT, "assets/data/events.json")))
acts = {a["id"]: a for a in data["activities"]}
stamp = datetime.datetime.now(datetime.timezone.utc).strftime("%Y%m%dT%H%M%SZ")

def esc(s): return s.replace("\\", "\\\\").replace(";", "\\;").replace(",", "\\,").replace("\n", "\\n")
def fold(line):
    out, b = [], line.encode()
    while len(b) > 73:
        cut = 73
        while (b[cut] & 0xC0) == 0x80: cut -= 1
        out.append(b[:cut].decode()); b = b" " + b[cut:]
    out.append(b.decode()); return "\r\n".join(out)
def vevent(e):
    if e.get("precision") == "month": return None
    a = acts[e["activity"]]
    s = datetime.date.fromisoformat(e["start"])
    end = datetime.date.fromisoformat(e.get("end", e["start"])) + datetime.timedelta(days=1)
    desc = f'{a["name"]} with The Restless & Reckless Adventure Club. Details: {BASE}{a["url"]}'
    L = ["BEGIN:VEVENT", f'UID:{e["id"]}@restlessreckless.com', f"DTSTAMP:{stamp}",
         f'DTSTART;VALUE=DATE:{s:%Y%m%d}', f'DTEND;VALUE=DATE:{end:%Y%m%d}',
         f'SUMMARY:{esc(e["title"])}', f'LOCATION:{esc(a["location"])}', f'DESCRIPTION:{esc(desc)}',
         f'URL:{BASE}{a["url"]}', "TRANSP:TRANSPARENT", "END:VEVENT"]
    return "\r\n".join(fold(x) for x in L)
def cal(name, events):
    head = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Restless & Reckless Adventure Club//Calendar//EN",
            "CALSCALE:GREGORIAN", "METHOD:PUBLISH", f"X-WR-CALNAME:{esc(name)}", "X-WR-TIMEZONE:America/Vancouver",
            "REFRESH-INTERVAL;VALUE=DURATION:PT12H", "X-PUBLISHED-TTL:PT12H"]
    body = [v for v in (vevent(e) for e in events) if v]
    return "\r\n".join([fold(x) for x in head] + body + ["END:VCALENDAR"]) + "\r\n"
open(os.path.join(ROOT, "calendar.ics"), "w", newline="").write(cal("R&R Adventure Club", data["events"]))
os.makedirs(os.path.join(ROOT, "assets/ics"), exist_ok=True)
for a in data["activities"]:
    evs = [e for e in data["events"] if e["activity"] == a["id"]]
    open(os.path.join(ROOT, f'assets/ics/{a["id"]}.ics'), "w", newline="").write(cal(f'R&R · {a["name"]}', evs))
print("built", len(data["events"]), "events,", len(data["activities"]), "activity feeds")
