"""Move the `moov` atom of an MP4 in front of `mdat` ("faststart"), losslessly.

A browser can only start playing an MP4 once it has read `moov` (the index of
where every frame lives). When `moov` sits at the end, it has to fetch the end
of the file first. This rewrites the file as ftyp, moov, everything else, and
shifts every chunk offset in stco/co64 by the size of the moved `moov`.

    python scripts/faststart.py public/images/projects/*/showcase.mp4

Files that already have `moov` before `mdat` are left untouched. Each rewrite
is checked: every chunk offset must point at the same bytes as before.
"""

import struct
import sys

CONTAINERS = {b"moov", b"trak", b"mdia", b"minf", b"stbl", b"edts", b"udta", b"dinf", b"mvex"}


def boxes(buf, start, end):
    """Yield (type, box_start, payload_start, box_end) for boxes in buf[start:end]."""
    pos = start
    while pos < end:
        size, typ = struct.unpack(">I4s", buf[pos:pos + 8])
        header = 8
        if size == 1:
            size = struct.unpack(">Q", buf[pos + 8:pos + 16])[0]
            header = 16
        elif size == 0:
            size = end - pos
        yield typ, pos, pos + header, pos + size
        pos += size


def chunk_offset_tables(buf, start, end):
    """Yield (payload_start, entry_count, is_64bit) for every stco/co64 in moov."""
    for typ, _, payload, box_end in boxes(buf, start, end):
        if typ in CONTAINERS:
            yield from chunk_offset_tables(buf, payload, box_end)
        elif typ in (b"stco", b"co64"):
            count = struct.unpack(">I", buf[payload + 4:payload + 8])[0]
            yield payload + 8, count, typ == b"co64"


def read_offsets(buf, moov_payload, moov_end):
    out = []
    for table, count, wide in chunk_offset_tables(buf, moov_payload, moov_end):
        fmt, step = (">Q", 8) if wide else (">I", 4)
        out += [struct.unpack(fmt, buf[table + i * step:table + (i + 1) * step])[0] for i in range(count)]
    return out


def faststart(path):
    data = open(path, "rb").read()
    top = list(boxes(data, 0, len(data)))
    order = [t for t, *_ in top]
    if b"moov" not in order or b"mdat" not in order:
        return f"skip (no moov/mdat): {path}"
    if order.index(b"moov") < order.index(b"mdat"):
        return f"already faststart: {path}"

    moov = next(b for b in top if b[0] == b"moov")
    moov_bytes = bytearray(data[moov[1]:moov[3]])
    shift = len(moov_bytes)

    # Offsets are absolute in the file; everything after ftyp moves by len(moov).
    ftyp_end = top[0][3] if top[0][0] == b"ftyp" else 0
    rel_payload = moov[2] - moov[1]
    for table, count, wide in chunk_offset_tables(moov_bytes, rel_payload, len(moov_bytes)):
        fmt, step = (">Q", 8) if wide else (">I", 4)
        for i in range(count):
            at = table + i * step
            old = struct.unpack(fmt, moov_bytes[at:at + step])[0]
            new = old + shift if old >= ftyp_end else old
            if not wide and new > 0xFFFFFFFF:
                raise SystemExit(f"{path}: offset overflows 32-bit stco, aborting")
            moov_bytes[at:at + step] = struct.pack(fmt, new)

    rest = b"".join(data[s:e] for t, s, _, e in top if t not in (b"ftyp", b"moov"))
    out = data[:ftyp_end] + bytes(moov_bytes) + rest

    # Verify: every chunk starts with the same bytes it did before.
    before = read_offsets(data, moov[2], moov[3])
    new_moov = next(b for b in boxes(out, 0, len(out)) if b[0] == b"moov")
    after = read_offsets(out, new_moov[2], new_moov[3])
    assert len(before) == len(after) and len(out) == len(data)
    for a, b in zip(before, after):
        assert data[a:a + 64] == out[b:b + 64], f"{path}: chunk moved incorrectly"

    open(path, "wb").write(out)
    return f"faststart applied ({len(before)} chunks verified): {path}"


if __name__ == "__main__":
    for p in sys.argv[1:]:
        print(faststart(p))
