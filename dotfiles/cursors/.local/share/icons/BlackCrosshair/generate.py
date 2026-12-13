from PIL import Image, ImageDraw

img = Image.new("RGBA", (17, 17), (0, 0, 0, 0))
draw = ImageDraw.Draw(img)

# Cruz negra de un píxel de grosor
draw.line((8, 2, 8, 14), fill="black", width=1)
draw.line((2, 8, 14, 8), fill="black", width=1)

img.save("cross.png")
