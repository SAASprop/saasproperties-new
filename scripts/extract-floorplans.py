"""
Turns each property's floor-plan PDF from Sanity into images and data for the
Floor Plans section.

A property gets floor plans when one of its overview documents in Sanity is a
floor-plan PDF (its button title mentions "floor plan"). Not every property has
one: brochures and fact sheets carry no plans, so those properties show only the
download buttons.

Each page of the PDF that reads like a plan sheet (it has "Unit Area" and
"Total Area" on it) is rendered twice into public/floorplans/<slug>/: the whole
sheet, for the full-screen viewer, and the drawing alone, cropped clear of the
sheet's own captions, for the page. Its unit type, bathrooms, areas and unit
number are read from the sheet's text, so the figures on the page and on the
drawing cannot drift apart. The result is
written to src/content/floorplans/<slug>.json, which the site reads at build.

Run it after `npm run content` whenever a floor-plan PDF is added or replaced:

    python3 -m venv .venv-floorplans
    .venv-floorplans/bin/pip install pypdfium2 pdfplumber pillow
    .venv-floorplans/bin/python scripts/extract-floorplans.py

Not part of the build: rendering PDFs needs these Python packages, and the
images it writes are committed like any other asset.
"""

import io
import json
import re
import sys
import tempfile
import urllib.request
from pathlib import Path

import pdfplumber
import pypdfium2 as pdfium
from PIL import Image, ImageChops

ROOT = Path(__file__).resolve().parent.parent
SNAPSHOTS = ROOT / "src/content/sanity"
DATA_OUT = ROOT / "src/content/floorplans"
IMAGES_OUT = ROOT / "public/floorplans"
MEDIA = "https://media.saasproperties.com/files/w2rp7oel/production"

# Wide enough to read room dimensions in the full-screen viewer, small enough
# to stay well under a megabyte a sheet.
SHEET_WIDTH = 1400

NUMBER = r"(\d[\d,]*(?:\.\d+)?)"
UNIT_TYPE = re.compile(r"(Studio|\d+\s*Bedrooms?)\s*,\s*(\d+)\s*Bathrooms?", re.I)
AREA = {
    key: re.compile(rf"{label}\s+{NUMBER}\s*Sq\.?\s*m\s+{NUMBER}\s*Sq\.?\s*ft", re.I)
    for key, label in (("unit", "Unit Area"), ("balcony", "Balcony Area"), ("total", "Total Area"))
}
UNIT_NUMBER = re.compile(r"Unit\s+Number\s+(\w+)", re.I)


def number(text):
    return float(text.replace(",", ""))


def label_of(kind):
    """'2 Bedrooms' and '2 Bedroom' both read as '2 Bedroom'; studios stay 'Studio'."""
    if kind.lower() == "studio":
        return "Studio"
    bedrooms = re.match(r"\d+", kind.strip()).group(0)
    return f"{bedrooms} Bedroom"


def read_sheet(text):
    kind = UNIT_TYPE.search(text)
    areas = {key: pattern.search(text) for key, pattern in AREA.items()}
    if not kind or not areas["total"]:
        return None
    unit = UNIT_NUMBER.search(text)
    sheet = {
        "label": label_of(kind.group(1)),
        "baths": int(kind.group(2)),
        "unit": unit.group(1) if unit else None,
        "totalSqm": number(areas["total"].group(1)),
        "totalSqft": number(areas["total"].group(2)),
    }
    for key in ("unit", "balcony"):
        if areas[key]:
            sheet[f"{key}Sqm"] = number(areas[key].group(1))
            sheet[f"{key}Sqft"] = number(areas[key].group(2))
    return sheet


def save_webp(image, path, quality=82):
    buffer = io.BytesIO()
    image.save(buffer, "WEBP", quality=quality, method=6)
    path.write_bytes(buffer.getvalue())


def paper_of(image):
    """The sheet's background: the commonest colour along its edges."""
    w, h = image.size
    edge = [image.getpixel((x, y)) for x in range(0, w, 7) for y in (2, h - 3)]
    edge += [image.getpixel((x, y)) for y in range(0, h, 7) for x in (2, w - 3)]
    return max(set(edge), key=edge.count)


def crop_drawing(image, caption_top):
    """
    The drawing alone, with a little air around it.

    Above the caption block (unit type, areas) the sheet holds the drawing and,
    on some sheets, the top of the key plan beside the caption. They are told
    apart by the paper between them: the sheet is cut into horizontal bands of
    ink separated by empty rows, and the tallest band is the drawing.
    """
    paper = paper_of(image)
    region = image.crop((0, 0, image.width, max(1, caption_top)))
    diff = ImageChops.difference(region, Image.new("RGB", region.size, paper)).convert("L")
    mask = diff.point(lambda v: 255 if v > 38 else 0)

    width, height = mask.size
    pixels = mask.load()
    inked = [any(pixels[x, y] for x in range(0, width, 2)) for y in range(height)]
    gap = int(0.02 * height)
    bands, start, empty = [], None, 0
    for y, ink in enumerate(inked + [False] * (gap + 1)):
        if ink:
            if start is None:
                start = y
            empty = 0
        elif start is not None:
            empty += 1
            if empty > gap:
                bands.append((start, y - empty + 1))
                start, empty = None, 0
    if not bands:
        return None, paper
    top, bottom = max(bands, key=lambda band: band[1] - band[0])

    box = mask.crop((0, top, width, bottom)).getbbox()
    left, right = box[0], box[2]
    pad = int(0.04 * max(right - left, bottom - top))
    return (
        region.crop((max(0, left - pad), max(0, top - pad), min(width, right + pad), min(height, bottom + pad))),
        paper,
    )


def caption_top_of(page, scale):
    """Where the sheet's caption starts, in rendered pixels: its unit-type line."""
    words = page.extract_words()
    for index, word in enumerate(words):
        if re.fullmatch(r"Studio,?|\d+", word["text"]) and index + 1 < len(words):
            following = " ".join(w["text"] for w in words[index:index + 4])
            if UNIT_TYPE.search(following):
                return int(word["top"] * scale) - int(0.015 * page.height * scale)
    for word in words:
        if word["text"].lower() == "unit":
            return int(word["top"] * scale) - int(0.06 * page.height * scale)
    return int(page.height * scale * 0.75)


def floorplan_ref(doc):
    for document in doc["overview"].get("documents") or []:
        if re.search(r"floor\s*plan", document["title"], re.I):
            return document["ref"]
    return None


def extract(slug, ref):
    file_id = ref.split("-")[1]
    url = f"{MEDIA}/{file_id}.pdf"
    print(f"{slug}: downloading {url}")
    # The media host's firewall turns away urllib's default user agent.
    request = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    data = urllib.request.urlopen(request, timeout=120).read()

    out_dir = IMAGES_OUT / slug
    out_dir.mkdir(parents=True, exist_ok=True)
    plans = []

    with tempfile.NamedTemporaryFile(suffix=".pdf") as tmp:
        tmp.write(data)
        tmp.flush()
        rendered = pdfium.PdfDocument(tmp.name)
        with pdfplumber.open(tmp.name) as pdf:
            for index, page in enumerate(pdf.pages):
                sheet = read_sheet(page.extract_text() or "")
                if not sheet:
                    continue
                number = len(plans) + 1
                pdf_page = rendered[index]
                scale = SHEET_WIDTH / pdf_page.get_width()
                image = pdf_page.render(scale=scale).to_pil().convert("RGB")

                sheet_name = f"{slug}-{number:02d}.webp"
                save_webp(image, out_dir / sheet_name)
                sheet["image"] = f"floorplans/{slug}/{sheet_name}"

                drawing, paper = crop_drawing(image, caption_top_of(page, SHEET_WIDTH / page.width))
                sheet["paper"] = "#{:02x}{:02x}{:02x}".format(*paper)
                if drawing:
                    drawing_name = f"{slug}-{number:02d}-plan.webp"
                    save_webp(drawing, out_dir / drawing_name, quality=85)
                    sheet["drawing"] = f"floorplans/{slug}/{drawing_name}"
                    sheet["drawingSize"] = list(drawing.size)
                sheet["page"] = index + 1
                plans.append(sheet)
                print(f"  page {index + 1}: {sheet['label']}, unit {sheet['unit']}, {sheet['totalSqm']} sqm")

    # Smallest home first, then by size within a type, as a buyer reads a range.
    order = lambda plan: (0 if plan["label"] == "Studio" else int(plan["label"].split()[0]), plan["totalSqm"])
    plans.sort(key=order)
    return plans


def main():
    DATA_OUT.mkdir(parents=True, exist_ok=True)
    found = set()
    for path in sorted(SNAPSHOTS.glob("*.json")):
        if path.name == "index.json":
            continue
        doc = json.loads(path.read_text())
        ref = floorplan_ref(doc)
        if not ref:
            continue
        slug = path.stem
        plans = extract(slug, ref)
        if not plans:
            print(f"{slug}: no plan sheets recognised in the PDF; skipped", file=sys.stderr)
            continue
        found.add(slug)
        target = DATA_OUT / f"{slug}.json"
        target.write_text(json.dumps({"source": ref, "plans": plans}, indent=2) + "\n")
        print(f"{slug}: {len(plans)} plans -> {target.relative_to(ROOT)}")

    for stale in DATA_OUT.glob("*.json"):
        if stale.stem not in found:
            stale.unlink()
            print(f"{stale.stem}: floor-plan PDF gone from Sanity; data removed")


if __name__ == "__main__":
    main()
