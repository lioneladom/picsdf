import os
from PIL import Image, ImageDraw

def generate_images():
    os.makedirs('www/test_images', exist_ok=True)
    
    # 1. Red Image (Landscape, 800x600)
    img_red = Image.new('RGB', (800, 600), color=(220, 53, 69))
    draw = ImageDraw.Draw(img_red)
    draw.rectangle([40, 40, 760, 560], outline=(255, 255, 255), width=4)
    # Simple cross hair to check rotation orientation
    draw.line([400, 50, 400, 550], fill=(255, 255, 255), width=2)
    draw.line([50, 300, 750, 300], fill=(255, 255, 255), width=2)
    img_red.save('www/test_images/red_landscape.jpg', 'JPEG', quality=95)
    
    # 2. Green Image (Portrait, 600x800)
    img_green = Image.new('RGB', (600, 800), color=(40, 167, 69))
    draw = ImageDraw.Draw(img_green)
    draw.rectangle([40, 40, 560, 760], outline=(255, 255, 255), width=4)
    draw.line([300, 50, 300, 750], fill=(255, 255, 255), width=2)
    draw.line([50, 400, 550, 400], fill=(255, 255, 255), width=2)
    img_green.save('www/test_images/green_portrait.jpg', 'JPEG', quality=95)
    
    # 3. Blue Image (Square, 800x800)
    img_blue = Image.new('RGB', (800, 800), color=(0, 123, 255))
    draw = ImageDraw.Draw(img_blue)
    draw.rectangle([40, 40, 760, 760], outline=(255, 255, 255), width=4)
    draw.line([400, 50, 400, 750], fill=(255, 255, 255), width=2)
    draw.line([50, 400, 750, 400], fill=(255, 255, 255), width=2)
    img_blue.save('www/test_images/blue_square.jpg', 'JPEG', quality=95)

    print("Test images generated successfully in './www/test_images/'")

if __name__ == '__main__':
    generate_images()
