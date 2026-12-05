#!/usr/bin/env python3
"""hooks.py — five hooks for a topic, and a timed .ass caption file for a 9:16 reel.

  python3 hooks.py hooks "paperless intake for a dental office"
  python3 hooks.py srt lines.txt --seconds 22 --format ass --out captions.ass
"""
import argparse, sys

HOOKS = [
    "Nobody talks about {t} — and it is costing you every week.",
    "I tried {t} the hard way so you do not have to.",
    "{t}: three things I wish someone had told me sooner.",
    "If you run a small business, {t} is the cheapest fix you are ignoring.",
    "Stop scrolling if {t} is on your list this month.",
    "The boring truth about {t} that actually works.",
    "We cut this down to 40 seconds — {t}, start to finish.",
    "Your competitor already fixed {t}. Here is the 10-minute version.",
    "No camera, no crew, no budget: {t} in one afternoon.",
    "{t}, explained without the jargon.",
]

ASS_HEAD = """[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 0
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Reel,Sans,{size},&H00FFFFFF,&H000000FF,&H00101010,&H80000000,1,0,0,0,100,100,0,0,1,{outline},2,2,90,90,{margin},1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""

def wrap(text, max_chars=22, max_lines=2):
    words, lines, cur = text.split(), [], ""
    for w in words:
        trial = (cur + " " + w).strip()
        if len(trial) <= max_chars:
            cur = trial
        else:
            if cur: lines.append(cur)
            cur = w
    if cur: lines.append(cur)
    if len(lines) > max_lines:
        lines = lines[:max_lines-1] + [" ".join(lines[max_lines-1:])]
    return lines

def ass_ts(sec):
    h, rem = divmod(sec, 3600)
    m, s = divmod(rem, 60)
    return f"{int(h)}:{int(m):02d}:{s:05.2f}"

def cmd_hooks(a):
    topic = a.topic.strip().lower()
    for i, tpl in enumerate(HOOKS[:max(1, min(len(HOOKS), a.count))], 1):
        print(f"{i}. {tpl.format(t=topic)}")

def cmd_srt(a):
    lines = [ln.strip() for ln in open(a.lines, encoding="utf-8") if ln.strip()]
    if not lines: sys.exit("no caption lines found")
    per = a.seconds / len(lines)
    out = [ASS_HEAD.format(size=a.size, outline=a.outline, margin=a.margin)]
    for i, ln in enumerate(lines, 1):
        start, end = (i-1)*per, max((i-1)*per + 0.4, i*per - 0.08)
        body = "\\N".join(wrap(ln, a.chars))
        out.append(f"Dialogue: 0,{ass_ts(start)},{ass_ts(end)},Reel,,0,0,0,,{body}")
    text = "\n".join(out)
    if a.out:
        open(a.out, "w", encoding="utf-8").write(text)
        print(f"wrote {a.out} ({len(lines)} cues, {a.seconds:g}s)")
    else:
        print(text)

p = argparse.ArgumentParser()
sub = p.add_subparsers(dest="cmd", required=True)
h = sub.add_parser("hooks"); h.add_argument("topic"); h.add_argument("--count", type=int, default=5); h.set_defaults(fn=cmd_hooks)
s = sub.add_parser("srt"); s.add_argument("lines"); s.add_argument("--seconds", type=float, default=20.0)
s.add_argument("--chars", type=int, default=22); s.add_argument("--out", default="")
s.add_argument("--size", type=int, default=84); s.add_argument("--outline", type=int, default=9)
s.add_argument("--margin", type=int, default=360); s.set_defaults(fn=cmd_srt)
a = p.parse_args(); a.fn(a)