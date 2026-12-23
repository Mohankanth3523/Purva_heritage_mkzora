"""
Extract embedded images from the project PDFs WITHOUT re-encoding.
The source PDFs are opened read-only and never modified.

  python -m pip install pymupdf
  python scripts/extract-pdf-images.py

Output: assets-source/<pdf-slug>/p<page>-<n>.<ext> (git-ignored, large).
Curate the ones the site uses into src/assets/{renders,plans,brand}/ and
import them with ?preset=… so Vite generates WebP/JPEG sizes.
"""
from pathlib import Path
import pymupdf  # PyMuPDF

ROOT = Path(__file__).resolve().parents[1]
SOURCE_DIR = ROOT.parent  # the "Purva Heritage" asset folder
OUT = ROOT / "assets-source"
PDFS = {
    "floor-plan-brochure": "Purva Heritage Floor Plan Brochure copy.pdf",
    # The main brochure stores pages as hundreds of small tiles; render pages
    # instead (see README) rather than extracting tiles.
}
MIN_SIDE = 1200  # skip tiles, icons and textures


def main() -> None:
    for slug, name in PDFS.items():
        src = SOURCE_DIR / name
        out = OUT / slug
        out.mkdir(parents=True, exist_ok=True)
        with pymupdf.open(src) as doc:
            for page in doc:
                for n, info in enumerate(page.get_images(full=True), start=1):
                    xref, w, h = info[0], info[2], info[3]
                    if min(w, h) < MIN_SIDE:
                        continue
                    img = doc.extract_image(xref)
                    path = out / f"p{page.number + 1:02d}-{n}.{img['ext']}"
                    path.write_bytes(img["image"])
                    print(f"{path.relative_to(ROOT)}  {w}x{h}")


if __name__ == "__main__":
    main()
