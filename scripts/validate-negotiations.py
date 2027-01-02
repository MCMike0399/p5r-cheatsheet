#!/usr/bin/env python3
"""Read-only comparison against a pinned, game-extracted P5 Royal negotiation table.

Run: python3 scripts/validate-negotiations.py
Offline: python3 scripts/validate-negotiations.py --source /path/to/p5-royal.json
Self-test: python3 scripts/validate-negotiations.py --self-test
The source checksum is checked in either mode. No repository files are written.
"""

import argparse
import collections
import hashlib
import json
from pathlib import Path
import sys
import urllib.request

REVISION = "4bfc370e6d803767347a2ac361b33af40788bd26"
SOURCE_URL = (
    "https://raw.githubusercontent.com/sexnine/p5-negotiation-guide/"
    f"{REVISION}/src/lib/questions/p5-royal.json"
)
SOURCE_SHA256 = "d47275006402b09c74490d5a034b0e36a85785d00bb9fb221acf7931cdb903c8"
# The extraction UI explicitly labels this column order. It differs from our JSON.
SOURCE_PERSONALITIES = ("timid", "irritable", "upbeat", "gloomy")
MARKERS = {"good": "GOOD🎶", "ok": "OK💦", "bad": "BAD💢"}
# Retained community records with no exact extracted Royal counterpart.
UNRESOLVED_PROMPTS = {
    "...But be-hee-fore all that, let's enjoy a little chat, ho!",
    "Confess your sins.",
    "...I'm not going to go easy on you for doing something like this, you know...",
    "Maybe kids got spanked a long time ago, but people don't do that anymore, right?",
    "What did you want, coming all the way to a place like this?",
    'Why do they like "making out"?',
}

# Extraction contradicts existing Royal reports at these cells; keep their flags.
UNRESOLVED_REACTIONS = {
    ('baba_1_1', 0, 'upbeat'),
    ('baba_1_6', 2, 'irritable'),
    ('baba_1_6', 2, 'timid'),
    ('child_0_0', 2, 'timid'),
    ('child_0_5', 0, 'gloomy'),
    ('child_1_0', 0, 'timid'),
    ('child_1_5', 0, 'timid'),
    ('child_1_7', 2, 'irritable'),
    ('jigaku_1_14', 1, 'gloomy'),
    ('kemono_0_0', 1, 'upbeat'),
    ('kemono_0_2', 2, 'timid'),
    ('lady_0_0', 0, 'gloomy'),
    ('lady_0_2', 0, 'timid'),
    ('lady_0_6', 0, 'gloomy'),
    ('lady_0_7', 2, 'gloomy'),
    ('lady_1_5', 2, 'timid'),
    ('lady_1_6', 1, 'timid'),
    ('lady_1_7', 0, 'gloomy'),
    ('majo_1_0', 1, 'upbeat'),
    ('oyaji_0_2', 0, 'upbeat'),
    ('oyaji_1_10', 1, 'timid'),
    ('priest_1_5', 2, 'timid'),
    ('priest_1_5', 2, 'upbeat'),
    ('youngmen_0_5', 0, 'upbeat'),
    ('youngmen_1_1', 2, 'timid'),
    ('youngmen_1_13', 1, 'irritable'),
    ('youngwomen_1_1', 0, 'irritable'),
}
SHADOW_SPELLING_CORRECTIONS = {"Dyonisus": "Dionysus", "Jack-o-Lantern": "Jack-o'-Lantern"}


def differences(source, local, catalog=True):
    errors = []
    source_by_question = {q["chats"][1]: q for q in source}
    counts = collections.Counter(q["question"] for q in local)
    if catalog and (len(source) != 264 or len(source_by_question) != 264):
        errors.append("Expected 264 distinct source encounters")
    if any(count != 1 for count in counts.values()):
        errors.append("Duplicate local question text")
    matched = set()
    unresolved = set()
    checked_cells = 0
    flagged = 0
    blanks = 0
    for row in local:
        question = row["question"]
        shadows = row.get("shadows", [])
        if len(shadows) != len(set(shadows)):
            errors.append(f"Duplicate shadow attribution: {question}")
        for shadow in row.get("shadows", []):
            if shadow == "None":
                errors.append(f"Placeholder is not a shadow attribution: {question}")
            if shadow in SHADOW_SPELLING_CORRECTIONS:
                errors.append(f"Obsolete shadow spelling: {shadow}; use {SHADOW_SPELLING_CORRECTIONS[shadow]}")
        answers = row["answers"]
        if len(answers) != 3:
            errors.append(f"Expected three answer options: {question}")
        expected = source_by_question.get(question)
        if expected:
            matched.add(question)
            if [answer["answer"] for answer in answers] != expected["choices"]:
                errors.append(f"Royal answer wording/order differs: {expected['uid']}")
            for answer_index, (answer, outcomes) in enumerate(zip(answers, expected["reactions_table"])):
                for personality, outcome in zip(SOURCE_PERSONALITIES, outcomes):
                    checked_cells += 1
                    if (expected["uid"], answer_index, personality) in UNRESOLVED_REACTIONS:
                        if personality not in answer.get("unconfirmed", []):
                            errors.append(f"Conflicting Royal reaction lacks uncertainty flag: {expected['uid']} / {personality}")
                    if answer[personality] != MARKERS[outcome]:
                        errors.append(f"Outcome differs: {expected['uid']} / {answer['answer']} / {personality}")
        elif question in UNRESOLVED_PROMPTS:
            unresolved.add(question)
            for answer in answers:
                for personality in SOURCE_PERSONALITIES:
                    if answer[personality] != "-" and personality not in answer.get("unconfirmed", []):
                        errors.append(f"Unresolved Royal reaction lacks uncertainty flag: {question} / {personality}")
        else:
            errors.append(f"Unknown prompt has not been reviewed: {question}")
        for answer in answers:
            flags = answer.get("unconfirmed", [])
            if len(flags) != len(set(flags)) or not set(flags).issubset(SOURCE_PERSONALITIES):
                errors.append(f"Invalid uncertainty flags: {question}")
            for personality in SOURCE_PERSONALITIES:
                if answer[personality] not in {*MARKERS.values(), "-"}:
                    errors.append(f"Invalid outcome marker: {question} / {personality}")
                flagged += personality in flags
                blanks += answer[personality] == "-"
    missing = set(source_by_question) - matched
    if missing:
        errors.append(f"Missing {len(missing)} Royal encounters: {sorted(missing)}")
    if catalog and unresolved != UNRESOLVED_PROMPTS:
        errors.append("Retained unresolved prompt set changed; document each resolution before updating it")
    stats = {
        "stored_rows": len(local),
        "royal_encounters_checked": len(matched),
        "royal_outcome_cells_checked": checked_cells,
        "retained_unresolved_prompts": len(unresolved),
        "unconfirmed_cells": flagged,
        "blank_cells": blanks,
        "errors": errors,
    }
    return errors, stats


def self_test():
    source = [
        {
            "chats": ["fixture", "Hello?"],
            "uid": "fixture",
            "choices": ["Yes", "No", "Maybe"],
            "reactions_table": [
                ["good", "good", "good", "good"],
                ["bad", "bad", "bad", "bad"],
                ["ok", "ok", "ok", "ok"],
            ],
        }
    ]
    good = {
        "question": "Hello?",
        "shadows": [],
        "answers": [
            {"answer": "Yes", "timid": "GOOD🎶", "irritable": "GOOD🎶", "upbeat": "GOOD🎶", "gloomy": "GOOD🎶"},
            {"answer": "No", "timid": "BAD💢", "irritable": "BAD💢", "upbeat": "BAD💢", "gloomy": "BAD💢"},
            {"answer": "Maybe", "timid": "OK💦", "irritable": "OK💦", "upbeat": "OK💦", "gloomy": "OK💦"},
        ],
    }
    broken = json.loads(json.dumps(good))
    broken["answers"][0]["timid"] = "BAD💢"
    clean_errors, _stats = differences(source, [good], catalog=False)
    broken_errors, _stats = differences(source, [broken], catalog=False)
    if clean_errors:
        print("self-test: matching record was rejected")
        print(json.dumps(clean_errors, indent=2))
        return 1
    outcome = [error for error in broken_errors if error.startswith("Outcome differs:")]
    if not outcome:
        print("self-test: flipped outcome was accepted")
        print(json.dumps(broken_errors, indent=2))
        return 1
    print(json.dumps({"self_test": "flipped outcome rejected", "error": outcome[0]}, indent=2))
    return 0


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--self-test", action="store_true", help="Reject a flipped outcome without reading the pinned source")
    parser.add_argument("--source", type=Path, help="Use cached pinned source JSON")
    parser.add_argument(
        "--data",
        type=Path,
        default=Path(__file__).resolve().parents[1] / "data" / "negotiation.json",
    )
    args = parser.parse_args()
    if args.self_test:
        return self_test()
    raw = args.source.read_bytes() if args.source else urllib.request.urlopen(SOURCE_URL, timeout=30).read()
    digest = hashlib.sha256(raw).hexdigest()
    if digest != SOURCE_SHA256:
        raise ValueError(f"Source checksum changed: {digest}; review provenance before changing the pin")
    source = json.loads(raw)
    local = json.loads(args.data.read_text())
    errors, stats = differences(source, local)
    print(json.dumps({"source_revision": REVISION, "source_sha256": digest, **stats}, indent=2))
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
