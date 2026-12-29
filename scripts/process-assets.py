"""Clean the supplied PNG art and export small transparent WebP files.

Run from the project root:
    python scripts/process-assets.py

It reads public/flowers/*.png and public/wraps/*.png, removes the studio
background, removes small stray marks, and writes WebP files beside them.
The original PNG files are moved to assets-src/originals/.
"""

from pathlib import Path
import os
import shutil

import numpy as np
from PIL import Image
from rembg import new_session, remove
from scipy import ndimage

ROOT = Path(__file__).resolve().parent.parent
# u2netp is small and fast on a laptop CPU. Set REMBG_MODEL=bria-rmbg for the larger model.
SESSION = new_session(os.environ.get("REMBG_MODEL", "u2netp"))


def keep_main_parts(image: Image.Image, min_fraction: float) -> Image.Image:
    """Remove small islands such as the sparkle mark."""
    image = image.convert("RGBA")
    arr = np.array(image)
    alpha = arr[..., 3]
    mask = alpha > 24
    labels, count = ndimage.label(mask, structure=np.ones((3, 3)))

    if count > 1:
        sizes = ndimage.sum(mask, labels, range(1, count + 1))
        largest = float(sizes.max())
        keep = np.zeros_like(mask)
        for index, size in enumerate(sizes, start=1):
            if size >= largest * min_fraction:
                keep |= labels == index
        keep = ndimage.binary_dilation(keep, iterations=2)
        arr[..., 3] = np.where(keep, alpha, 0)

    return Image.fromarray(arr, "RGBA")


def fit_canvas(image: Image.Image, width: int, height: int, pad: int) -> Image.Image:
    bbox = image.getbbox()
    if bbox is None:
        return Image.new("RGBA", (width, height), (0, 0, 0, 0))

    cropped = image.crop(bbox)
    target_w, target_h = width - 2 * pad, height - 2 * pad
    ratio = min(target_w / cropped.width, target_h / cropped.height)
    new_size = (max(1, round(cropped.width * ratio)), max(1, round(cropped.height * ratio)))
    resized = cropped.resize(new_size, Image.Resampling.LANCZOS)

    canvas = Image.new("RGBA", (width, height), (0, 0, 0, 0))
    canvas.alpha_composite(
        resized,
        ((width - new_size[0]) // 2, (height - new_size[1]) // 2),
    )
    return canvas


def process_folder(folder: str, output_size: tuple[int, int], pad: int, quality: int, min_fraction: float):
    source_dir = ROOT / "public" / folder
    originals_dir = ROOT / "assets-src" / "originals" / folder
    originals_dir.mkdir(parents=True, exist_ok=True)

    for source in sorted(source_dir.glob("*.png")):
        target = source.with_suffix(".webp")
        if target.exists():
            shutil.move(str(source), str(originals_dir / source.name))
            print(f"{folder}/{source.name}: skip, {target.name} already exists")
            continue

        original = Image.open(source)
        cutout = remove(original, session=SESSION, post_process_mask=True)
        cutout = keep_main_parts(cutout, min_fraction)
        final = fit_canvas(cutout, output_size[0], output_size[1], pad)
        final.save(target, "WEBP", quality=quality, method=6)
        print(f"{folder}/{source.name} -> {target.name} ({target.stat().st_size // 1024} KB)")
        shutil.move(str(source), str(originals_dir / source.name))


if __name__ == "__main__":
    process_folder("flowers", (512, 512), 12, 86, 0.015)
    process_folder("wraps", (720, 1080), 8, 86, 0.05)
