#!/usr/bin/env python3
"""Draws an EAN-13 barcode as a PNG, with no third-party libraries.

Used by the CI smoke test: the picture is pushed to the emulator's gallery and the app
has to read the code out of it, the same way it would from a photo he took.

    python3 scripts/make-ean13.py out.png [digits]
"""
import struct
import sys
import zlib

L = ['0001101', '0011001', '0010011', '0111101', '0100011',
     '0110001', '0101111', '0111011', '0110111', '0001011']
G = ['0100111', '0110011', '0011011', '0100001', '0011101',
     '0111001', '0000101', '0010001', '0001001', '0010111']
R = ['1110010', '1100110', '1101100', '1000010', '1011100',
     '1001110', '1010000', '1000100', '1001000', '1110100']
PARITY = ['LLLLLL', 'LLGLGG', 'LLGGLG', 'LLGGGL', 'LGLLGG',
          'LGGLLG', 'LGGGLL', 'LGLGLG', 'LGLGGL', 'LGGLGL']


def check_digit(twelve):
    total = 0
    for i, ch in enumerate(twelve):
        total += int(ch) * (1 if i % 2 == 0 else 3)
    return str((10 - total % 10) % 10)


def modules(digits):
    """The 95 modules of a full EAN-13, as '1'/'0'."""
    assert len(digits) == 13 and digits.isdigit(), 'EAN-13 is 13 digits'
    left, right = digits[1:7], digits[7:]
    parity = PARITY[int(digits[0])]
    out = '101'
    for ch, p in zip(left, parity):
        out += (L if p == 'L' else G)[int(ch)]
    out += '01010'
    for ch in right:
        out += R[int(ch)]
    out += '101'
    assert len(out) == 95, len(out)
    return out


def png(width, height, rows):
    """Minimal RGB PNG writer."""
    def chunk(tag, data):
        payload = tag + data
        return (struct.pack('>I', len(data)) + payload +
                struct.pack('>I', zlib.crc32(payload) & 0xFFFFFFFF))

    raw = b''.join(b'\x00' + row for row in rows)
    return (b'\x89PNG\r\n\x1a\n' +
            chunk(b'IHDR', struct.pack('>IIBBBBB', width, height, 8, 2, 0, 0, 0)) +
            chunk(b'IDAT', zlib.compress(raw, 9)) +
            chunk(b'IEND', b''))


def main():
    out = sys.argv[1] if len(sys.argv) > 1 else 'ean13.png'
    twelve = sys.argv[2] if len(sys.argv) > 2 else '629104150021'
    twelve = twelve[:12].ljust(12, '0')
    digits = twelve + check_digit(twelve)

    mod = modules(digits)
    scale, bar_h, quiet = 4, 120, 12          # px per module, bar height, quiet zone modules
    width = (len(mod) + quiet * 2) * scale
    height = bar_h + 24

    white = b'\xff\xff\xff'
    black = b'\x00\x00\x00'
    rows = []
    for y in range(height):
        row = bytearray()
        row += white * (quiet * scale)
        for bit in mod:
            row += (black if bit == '1' and y < bar_h else white) * scale
        row += white * (quiet * scale)
        rows.append(bytes(row))

    with open(out, 'wb') as fh:
        fh.write(png(width, height, rows))
    print(f'{out}: EAN-13 {digits} ({width}x{height})')


if __name__ == '__main__':
    main()
