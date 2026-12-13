

from PIL import Image, ImageDraw

for size in (32, 48, 64):
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)

    center = size // 2
    arm = size // 3
    thickness = max(2, size // 24)

    draw.line(
        (center, center - arm, center, center + arm),
        fill=(0, 0, 0, 255),
        width=thickness
    )

    draw.line(
        (center - arm, center, center + arm, center),
        fill=(0, 0, 0, 255),
        width=thickness
    )

    img.save(f"image{size}.png")
