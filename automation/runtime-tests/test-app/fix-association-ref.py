"""Works around an mxcli bug: on a pluggable widget's association property linked to a list data source,
`mxcli exec` stores the path step's DestinationEntity as the data source's entity instead of the entity the
association leads to, and mx check reports CE8812 "Association ... does not lead to entity ...".

Usage: fix-association-ref.py <project.mpr> <Module.Association> <wrong Module.Entity> <right Module.Entity>
Rewrites matching DomainModels$EntityRefStep values in the MPR v2 units and updates their ContentsHash.
"""
import base64
import hashlib
import pathlib
import sqlite3
import struct
import sys
import uuid

FIXED = {0x01: 8, 0x08: 1, 0x09: 8, 0x0A: 0, 0x10: 4, 0x11: 8, 0x12: 8}


def read_cstring(b, i):
    end = b.index(b"\x00", i)
    return b[i:end].decode(), end + 1


def parse_doc(b, i=0):
    size = struct.unpack_from("<i", b, i)[0]
    end, i, elems = i + size - 1, i + 4, []
    while i < end:
        t = b[i]
        key, i = read_cstring(b, i + 1)
        if t in (0x03, 0x04):
            n = struct.unpack_from("<i", b, i)[0]
            value, i = parse_doc(b, i)[0], i + n
        elif t == 0x02:
            n = struct.unpack_from("<i", b, i)[0]
            value, i = b[i + 4 : i + 3 + n].decode(), i + 4 + n
        elif t == 0x05:
            n = struct.unpack_from("<i", b, i)[0]
            value, i = b[i : i + 5 + n], i + 5 + n
        elif t in FIXED:
            value, i = b[i : i + FIXED[t]], i + FIXED[t]
        else:
            raise ValueError(f"unsupported BSON type {t:#x}")
        elems.append([t, key, value])
    return elems, i + 1


def write_doc(elems):
    body = b""
    for t, key, value in elems:
        body += bytes([t]) + key.encode() + b"\x00"
        if t in (0x03, 0x04):
            body += write_doc(value)
        elif t == 0x02:
            raw = value.encode() + b"\x00"
            body += struct.pack("<i", len(raw)) + raw
        else:
            body += value
    return struct.pack("<i", len(body) + 5) + body + b"\x00"


def fix(elems, assoc, wrong, right):
    count = 0
    fields = {key: e for e in elems for key in [e[1]]}
    if (
        fields.get("$Type", [0, 0, None])[2] == "DomainModels$EntityRefStep"
        and fields.get("Association", [0, 0, None])[2] == assoc
        and fields.get("DestinationEntity", [0, 0, None])[2] == wrong
    ):
        fields["DestinationEntity"][2] = right
        count += 1
    for t, _, value in elems:
        if t in (0x03, 0x04):
            count += fix(value, assoc, wrong, right)
    return count


def main():
    mpr, assoc, wrong, right = sys.argv[1:5]
    root = pathlib.Path(mpr).parent / "mprcontents"
    db = sqlite3.connect(mpr)
    total = 0
    for unit in root.rglob("*.mxunit"):
        raw = unit.read_bytes()
        if assoc.encode() not in raw:
            continue
        elems, _ = parse_doc(raw)
        count = fix(elems, assoc, wrong, right)
        if not count:
            continue
        new = write_doc(elems)
        assert parse_doc(new)[0] == elems
        unit.write_bytes(new)
        digest = base64.b64encode(hashlib.sha256(new).digest()).decode()
        unit_id = uuid.UUID(unit.stem)
        cur = db.execute("update Unit set ContentsHash = ? where UnitID in (?, ?)", (digest, unit_id.bytes, unit_id.bytes_le))
        if cur.rowcount != 1:
            raise SystemExit(f"no Unit row for {unit.stem}")
        total += count
    db.commit()
    if total == 0:
        raise SystemExit(f"no {assoc} step pointing at {wrong} found (mxcli fixed? then drop this script)")
    print(f"fixed {total} {assoc} step(s): DestinationEntity {wrong} -> {right}")


main()
