import os
from PIL import Image, ImageChops

def trim_white_border(image_path, output_path):
    img = Image.open(image_path).convert("RGBA")
    
    # Create a background image with white to compare
    bg = Image.new("RGBA", img.size, (255, 255, 255, 255))
    
    # Find the difference between input and white background
    diff = ImageChops.difference(img, bg)
    
    # Get the bounding box of non-white pixels
    bbox = diff.getbbox()
    
    if bbox:
        # User wants the green to "fill the whole icon"
        # We can expand the bbox slightly or just crop precisely
        print(f"BBox found: {bbox}")
        cropped = img.crop(bbox)
        cropped.save(output_path, "PNG")
        print(f"Saved cropped icon to: {output_path}")
    else:
        print("No content found (image might be all white)")

# Paths
INPUT_PATH = r"C:\Users\DELL\.gemini\antigravity\brain\c5aa5ab2-bbf7-43db-b7d1-2bc998a2d7f5\attachments\input_file_0.png"
OUTPUT_MOBILE = r"C:\Users\DELL\Documents\new build\mobile\assets\images\logo.png"
OUTPUT_WEB = r"C:\Users\DELL\Documents\new build\public\favicon.png"

# Ensure dir for web
os.makedirs(r"C:\Users\DELL\Documents\new build\public", exist_ok=True)

trim_white_border(INPUT_PATH, OUTPUT_MOBILE)
trim_white_border(INPUT_PATH, OUTPUT_WEB)
