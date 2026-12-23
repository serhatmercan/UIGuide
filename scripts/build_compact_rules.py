"""Build ai/AGENTS.md, the compact rule file, from the UI rules and the README.

Adapted from GWGuide's tools/build_compact_rules.py for UIGuide.

Every rule of docs/UI-Development-Rules.md, section 0 included, gets one line:
the rule number and the rule's heading, which states the rule in one sentence.
Backticks in a heading are kept as written; a Markdown link is reduced to its
text. A section without rules (section 20, the example project profiles) is
left out. A section or rule with a "> **Lifecycle:**" line carries its label,
as written, in brackets. A rule with a "> ⚠️ **VERSION-DEPENDENT" callout ends
with "(version-dependent)". A rule whose text is marked **[verify]** or
**[verify: <what>]** ends with "(verify)"; a rule marked *Withdrawn* ends with
"(withdrawn)". A marker that a rule only describes ("is marked **[verify]**")
does not count.

The rule numbers must run without gaps within each section (n.1, n.2, ...)
and occur once; otherwise the build fails.

After the rules, the section "Where to look" has one line per row of the
README table "Find It Fast": the topic, the files as paths from the guide's
root, and the rule sections the row names. A path in a link writes a space
as %20 (TOOLS/GRIDTABLE%20-%20UI/Grid.js); the file shows it decoded. The
build fails if a row has a link with a raw space, names a missing file, links a rule section under an
anchor that no section of the rules has, or if the table leaves out a rule
section that has rules, or a top-level folder in git.

--check fails if ai/AGENTS.md is not the file this script would write, if
ai/AGENTS.md lacks a rule line or has one twice, and, if context7.json
exists, if one of its rules does not end with "(UI Rule n.m)" or
"(UI Rules n.m, n.m)", or names a rule that does not exist.

Usage (from any folder; Python 3.10 or later, git on the PATH):
    python scripts/build_compact_rules.py            write ai/AGENTS.md
    python scripts/build_compact_rules.py --check    exit 1 if ai/AGENTS.md is not current
    python scripts/build_compact_rules.py --stdout   print the file instead of writing it

Exit codes: 0 success; 1 --check found a difference or an error, or an input
error (a gap or a duplicate in the rule numbers, a "Find It Fast" row naming
a missing file or anchor, a section or folder the table leaves out), reported
on stderr; 2 invalid command-line arguments (argparse).
"""
from __future__ import annotations

import argparse
import json
import pathlib
import re
import subprocess
import sys
import urllib.parse

ROOT = pathlib.Path(__file__).resolve().parent.parent
RULES_PATH = "docs/UI-Development-Rules.md"
RULES = ROOT / RULES_PATH
README = ROOT / "README.md"
OUTPUT = ROOT / "ai" / "AGENTS.md"
REPOSITORY = "https://github.com/serhatmercan/UIGuide"
GW_AGENTS = "https://github.com/serhatmercan/GWGuide/blob/master/ai/AGENTS.md"
CDS_AGENTS = "https://github.com/serhatmercan/CDSGuide/blob/master/ai/AGENTS.md"
JS_GUIDE = "https://github.com/serhatmercan/JSGuide"
CONTEXT7 = ROOT / "context7.json"
CONTEXT7_CITE = re.compile(r"\(UI Rules? (\d+\.\d+(?:(?:, | and )\d+\.\d+)*)\)$")

# top-level folders that are not guide content
NON_CONTENT_FOLDERS = {"ai", "scripts"}

HEADER = (
    "# UI Development Rules — compact\n"
    "\n"
    "One line per rule. Cite rules by number (UI Rule 6.4). "
    "Apply them to new and changed SAPUI5 and Fiori code: controllers, views, fragments, "
    "data binding, Fiori elements extensions and the UI side of OData services.\n"
    "\n"
    f"Generated from `{RULES_PATH}` and the \"Find It Fast\" table of `README.md` "
    f"of UIGuide ({REPOSITORY}) by `scripts/build_compact_rules.py`; do not edit by hand. "
    "The rules document holds the binding text and the reasons, the cookbook files the examples. "
    "Section 20 holds the example project profiles of `APPLICATION/` and `TYPESCRIPT/` "
    "and has no rules.\n"
    "\n"
    "Markers in brackets: a lifecycle label, such as \"(LEGACY / HISTORICAL REFERENCE)\", "
    "says how current the technology of a section or rule is; a legacy rule names what replaces it. "
    "\"(version-dependent)\" marks a rule about a feature that not every UI5 version has; "
    "check it against the minimum version of the app (UI Rule 1.1). "
    "\"(verify)\" marks a rule with a statement that is not yet confirmed, "
    "\"(withdrawn)\" a rule that no longer applies.\n"
    "\n"
    "Scope: SAPUI5 in JavaScript, mostly on OData V2. Legacy APIs and commented-out "
    "alternatives in the examples are kept on purpose; never modernize them for style. "
    "`TYPESCRIPT/` is the example of OData V4 and TypeScript (OpenUI5 1.148). "
    "Version 1.120 is the last long-term version that on-premise systems commonly run; "
    "a feature introduced after it is labelled `VERSION-DEPENDENT` (UI Rules 0.5, 1.3).\n"
    "\n"
    "BaseController: every controller extends one shared BaseController through its full "
    "module path; in this guide it is `com/serhatmercan/controller/BaseController` "
    "(`APPLICATION/BaseController.js`). Copy it into your app once and adapt its namespace; do not "
    "write a second one, and keep its public signatures stable (UI Rules 4.1, 4.7). "
    "`TYPESCRIPT/` has its own V4 BaseController, `com/serhatmercan/orders/controller/BaseController`.\n"
    "\n"
    "Labels in the code: the lifecycle labels are `CURRENT / RECOMMENDED`, "
    "`CLASSIC BUT STILL RELEVANT`, `LEGACY / HISTORICAL REFERENCE`, `VERSION-DEPENDENT` and "
    "`ABAP CLOUD / MODERN CONTEXT`. A comment `// Legacy Pattern: <API> — <modern equivalent>` "
    "marks legacy code that stays as it is; write new code with the modern equivalent it names. "
    "`// VERSION-DEPENDENT:` and `// NOT A RELEASED API` mark code to check in your system.\n"
    "\n"
    f"Other guides (UI Rule 0.3): the OData service side follows GWGuide ({GW_AGENTS}), "
    f"CDS annotations follow CDSGuide ({CDS_AGENTS}), plain JavaScript follows JSGuide ({JS_GUIDE}).\n"
)

MAP_SECTION = "Find It Fast"
MAP_HEADER = (
    "\n## Where to look\n"
    "\n"
    "The files for a topic, and the rule sections that govern it. Paths are relative to "
    "the root of UIGuide. In a project that copied this file, read them under `../UIGuide/` "
    f"when the guide is cloned next to the project, or under {REPOSITORY}/blob/master/.\n"
    "\n"
)
LINK = re.compile(r"\[([^\]]*)\]\(([^)\s]+)\)")
MD_LINK = re.compile(r"\[([^\]]*)\]\([^)]*\)")
# A marker counts where it marks a statement, not where a rule describes the marker
# ("is marked **[verify]**", "is marked *Withdrawn*", as in Rules 0.4 and 1.3).
VERIFY_MARK = re.compile(r"(?<!marked )\*\*\[verify(?::[^\]]*)?\]\*\*")
WITHDRAWN_MARK = re.compile(r"^\*Withdrawn\*")
LIFECYCLE_MARK = re.compile(r"^> \*\*Lifecycle:\*\* `([^`]+)`", re.M)
VERSION_MARK = re.compile(r"^> ⚠️ \*\*VERSION-DEPENDENT", re.M)


def slug(heading: str) -> str:
    """Return the anchor GitHub gives a heading."""
    text = re.sub(r"[^\w\- ]", "", heading.strip().lower())
    return text.replace(" ", "-")


def rules_by_section(text: str) -> list[tuple[str, str, str, list[tuple[str, str, str]]]]:
    """Return (section number, title, intro, [(rule number, heading, body)]); fail on gaps and duplicates."""
    sections: list[list] = []
    current: list[str] | None = None
    for raw in text.splitlines():
        sec = re.match(r"^## (\d+) (.*)$", raw)
        if sec:
            sections.append([sec.group(1), sec.group(2).strip(), "", []])
            current = None
            continue
        rule = re.match(r"^### (\d+\.\d+) (.*)$", raw)
        if rule:
            if not sections:
                raise SystemExit(f"error: Rule {rule.group(1)} stands before the first section")
            current = [rule.group(1), rule.group(2).strip(), ""]
            sections[-1][3].append(current)
            continue
        if current is not None:
            current[2] += raw + "\n"
        elif sections:
            sections[-1][2] += raw + "\n"
    seen: set[str] = set()
    errors: list[str] = []
    for number, _title, _intro, rules in sections:
        for index, (num, _heading, _body) in enumerate(rules, start=1):
            if num in seen:
                errors.append(f"Rule {num} occurs twice")
            seen.add(num)
            expected = f"{number}.{index}"
            if num != expected:
                errors.append(f"section {number}: expected Rule {expected}, found Rule {num}")
    if errors:
        raise SystemExit(f"error: rule numbering in {RULES_PATH}: " + "; ".join(errors))
    return [(n, t, i, [tuple(r) for r in rs]) for n, t, i, rs in sections]  # type: ignore[misc]


def lifecycle(text: str) -> str | None:
    match = LIFECYCLE_MARK.search(text)
    return match.group(1) if match else None


def rule_line(num: str, heading: str, body: str) -> str:
    text = MD_LINK.sub(r"\1", heading).rstrip(".")
    if "*Withdrawn*" in heading or WITHDRAWN_MARK.match(body.strip()):
        return f"- {num} {text} (withdrawn)\n"
    marks = []
    label = lifecycle(body)
    if label:
        marks.append(label)
    if VERSION_MARK.search(body):
        marks.append("version-dependent")
    if VERIFY_MARK.search(body):
        marks.append("verify")
    return f"- {num} {text}" + (f" ({'; '.join(marks)})" if marks else "") + "\n"


def git_folders() -> list[str]:
    """Return the top-level folders that git tracks, spelled as in git, not as on the disk."""
    result = subprocess.run(["git", "ls-files"], cwd=ROOT, capture_output=True, text=True,
                            encoding="utf-8", check=False)
    if result.returncode != 0:
        raise SystemExit(f"error: git ls-files failed: {result.stderr.strip()}")
    return sorted({line.split("/", 1)[0] for line in result.stdout.splitlines() if "/" in line})


def topic_map(text: str, sections: dict[str, str], with_rules: set[str]) -> list[str]:
    """Return one line per row of the README table "Find It Fast"; fail on input errors."""
    anchors = {slug(f"{number} {title}"): number for number, title in sections.items()}
    lines: list[str] = []
    cited_sections: set[str] = set()
    cited_folders: set[str] = set()
    section = ""
    rows = 0
    for raw in text.splitlines():
        heading = re.match(r"^## (.*)$", raw)
        if heading:
            if section == MAP_SECTION:
                break
            section = heading.group(1).strip()
            continue
        if section != MAP_SECTION or not raw.startswith("|"):
            continue
        rows += 1
        if rows <= 2:  # header row and separator row
            continue
        cells = [cell.strip() for cell in raw.strip().strip("|").split("|")]
        files = [urllib.parse.unquote(href) for _text, href in LINK.findall(cells[1])] if len(cells) == 3 else []
        rule_links = [href for _text, href in LINK.findall(cells[2])] if len(cells) == 3 else []
        if not files or not rule_links:
            raise SystemExit(f'error: README "{MAP_SECTION}" row without files and rule links: {raw}')
        if cells[1].count("](") != len(files):
            raise SystemExit(f'error: README "{MAP_SECTION}" has a link that is not a single path '
                             f"(write a space as %20): {cells[1]}")
        for path in files:
            if "#" in path or not (ROOT / path).is_file():
                raise SystemExit(f'error: README "{MAP_SECTION}" names a missing file: {path}')
            if "/" in path:
                cited_folders.add(path.split("/", 1)[0])
        numbers = []
        for href in rule_links:
            path, _, anchor = href.partition("#")
            if path != RULES_PATH or anchor not in anchors:
                raise SystemExit(f'error: README "{MAP_SECTION}" links an unknown rule section: {href}')
            numbers.append(anchors[anchor])
        cited_sections.update(numbers)
        label = "section" if len(numbers) == 1 else "sections"
        lines.append(f"- {cells[0]}: {', '.join(files)} (rule {label} {', '.join(numbers)})\n")
    if not lines:
        raise SystemExit(f'error: README has no "{MAP_SECTION}" table')
    missing_sections = [n for n in sections if n in with_rules and n not in cited_sections]
    folders = [f for f in git_folders() if f not in NON_CONTENT_FOLDERS]
    missing_folders = [f for f in folders if f not in cited_folders]
    if missing_sections or missing_folders:
        raise SystemExit(f'error: README "{MAP_SECTION}" leaves out rule sections {missing_sections} '
                         f"and folders {missing_folders}")
    return lines


def build() -> tuple[str, list[str]]:
    """Return the file text and the rule numbers it must contain."""
    out = [HEADER]
    numbers: list[str] = []
    parsed = rules_by_section(RULES.read_text(encoding="utf-8"))
    for number, title, intro, rules in parsed:
        if not rules:
            continue
        label = lifecycle(intro)
        out.append(f"\n## {number} {title}" + (f" ({label})" if label else "") + "\n")
        for num, heading, body in rules:
            numbers.append(num)
            out.append(rule_line(num, heading, body))
    out.append(MAP_HEADER)
    out.extend(topic_map(README.read_text(encoding="utf-8"),
                         {n: t for n, t, _, _ in parsed}, {n for n, _, _, rs in parsed if rs}))
    return "".join(out), numbers


def agents_errors(numbers: list[str]) -> list[str]:
    """Name the rule lines that the existing ai/AGENTS.md lacks or has twice."""
    if not OUTPUT.exists():
        return ["ai/AGENTS.md does not exist"]
    found = re.findall(r"^- (\d+\.\d+) ", OUTPUT.read_text(encoding="utf-8"), re.M)
    errors = [f"ai/AGENTS.md has no line for Rule {num}" for num in numbers if num not in found]
    errors += [f"ai/AGENTS.md has Rule {num} {found.count(num)} times"
               for num in sorted(set(found)) if found.count(num) > 1]
    errors += [f"ai/AGENTS.md has a line for Rule {num}, which does not exist"
               for num in sorted(set(found)) if num not in numbers]
    return errors


def context7_errors(numbers: list[str]) -> list[str] | None:
    """Check the rules of context7.json; return None without the file."""
    if not CONTEXT7.exists():
        return None
    try:
        rules = json.loads(CONTEXT7.read_text(encoding="utf-8")).get("rules", [])
    except (json.JSONDecodeError, AttributeError) as exc:
        return [f"cannot be read: {exc}"]
    existing = set(re.findall(r"^### (\d+\.\d+) ", RULES.read_text(encoding="utf-8"), re.M))
    errors = []
    for index, rule in enumerate(rules, start=1):
        match = CONTEXT7_CITE.search(rule.rstrip())
        if not match:
            errors.append(f'rule {index} does not end with "(UI Rule n.m)": {rule[:60]}...')
            continue
        for num in re.findall(r"\d+\.\d+", match.group(1)):
            if num not in existing:
                errors.append(f"rule {index} cites Rule {num}, which does not exist")
            elif num not in numbers:
                errors.append(f"rule {index} cites Rule {num}, which is not in ai/AGENTS.md")
    return errors


def main() -> int:
    sys.stdout.reconfigure(encoding="utf-8")
    sys.stderr.reconfigure(encoding="utf-8")
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    group = parser.add_mutually_exclusive_group()
    group.add_argument("--check", action="store_true", help="exit 1 if ai/AGENTS.md is not current")
    group.add_argument("--stdout", action="store_true", help="print instead of writing ai/AGENTS.md")
    args = parser.parse_args()

    text, numbers = build()
    data = text.encode("utf-8")
    if args.stdout:
        sys.stdout.buffer.write(data)
        return 0
    if args.check:
        ok = True
        if OUTPUT.exists() and OUTPUT.read_bytes() == data:
            print("ai/AGENTS.md is current.")
        else:
            print("ai/AGENTS.md is not current; run python scripts/build_compact_rules.py", file=sys.stderr)
            ok = False
        for error in agents_errors(numbers):
            print(error, file=sys.stderr)
            ok = False
        if ok:
            print(f"ai/AGENTS.md has each of the {len(numbers)} rules once.")
        errors = context7_errors(numbers)
        if errors is None:
            print("context7.json: not present, not checked.")
        elif errors:
            for error in errors:
                print(f"context7.json: {error}", file=sys.stderr)
            ok = False
        else:
            print("context7.json: every rule names a rule that exists and is in ai/AGENTS.md.")
        return 0 if ok else 1
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    OUTPUT.write_bytes(data)
    print(f"Wrote {OUTPUT.relative_to(ROOT).as_posix()} ({len(data)} bytes).")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
