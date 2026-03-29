import io
import csv
from PIL import Image
from exceptions import SecurityThreatError

def is_pdf_safe(file_bytes: bytes) -> bool:

    if not isinstance(file_bytes, bytes):
        return False

    try:
        suspicious_tags = [b'/JavaScript', b'/JS', b'/OpenAction', b'/Launch']
        return not any(tag in file_bytes for tag in suspicious_tags)
    except Exception:
        return False

def is_svg_safe(file_bytes: bytes) -> bool:
    try:
        content = file_bytes.decode('utf-8', errors='ignore').lower()
        forbidden = ["<script", "onload=", "onerror=", "javascript:"]
        return not any(tag in content for tag in forbidden)
    except Exception:
        return False

def sanitize_image(file_bytes: bytes, true_mime: str) -> bytes:
    try:
        format_map = {'image/jpeg': 'JPEG', 'image/png': 'PNG', 'image/jpg': 'JPEG'}
        img_format = format_map.get(true_mime, 'JPEG')

        img = Image.open(io.BytesIO(file_bytes))

        img.thumbnail((1920, 1080), Image.Resampling.LANCZOS)

        if img.mode in ('RGBA', 'P') and img_format == 'JPEG':
            img = img.convert('RGB')

        clean_img = Image.new(img.mode, img.size)
        clean_img.putdata(list(img.getdata()))

        out = io.BytesIO()
        
        if img_format == 'JPEG':
            clean_img.save(out, format=img_format, optimize=True, quality=85)
        else:
            clean_img.save(out, format=img_format, optimize=True)

        return out.getvalue()
    except Exception:
        raise SecurityThreatError("Corrupted image data or fake extension")

def sanitize_csv_injection(file_bytes: bytes) -> bytes:
    try:
        content = file_bytes.decode('utf-8')
        reader = csv.reader(io.StringIO(content))
        out = io.StringIO()
        writer = csv.writer(out)

        for row in reader:
            safe_row = [f"'{cell}" if cell.startswith(('=', '+', '-', '@')) else cell for cell in row]
            writer.writerow(safe_row)

        return out.getvalue().encode('utf-8')
    except Exception:
        raise SecurityThreatError("Failed to parse and sanitize CSV file. Possible corruption.")