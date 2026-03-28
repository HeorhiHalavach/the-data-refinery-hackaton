import io
import filetype
from PIL import Image
import csv

def validate_magic_bytes(file_bytes: bytes, filename: str) -> bool:
    kind = filetype.guess(file_bytes)
    if filename.lower().endswith(('.csv', '.txt', '.md', '.svg')):
        if b'\x00' in file_bytes[:1024]:
            return False
        return True

    if kind is None:
        return False
        
    ext = filename.lower().split('.')[-1]
    
    if ext in ['jpg', 'jpeg'] and kind.extension not in ['jpg', 'jpeg']:
        return False
    if ext == 'png' and kind.extension != 'png':
        return False
    if ext == 'pdf' and kind.extension != 'pdf':
        return False

    return True

def is_pdf_safe(file_bytes: bytes) -> bool:
    suspicious_tags = [b'/JavaScript', b'/JS', b'/OpenAction', b'/Launch']
    for tag in suspicious_tags:
        if tag in file_bytes:
            return False
    return True

def is_svg_safe(file_bytes: bytes) -> bool:
    try:
        content = file_bytes.decode('utf-8', errors='ignore').lower()
        if "<script" in content or "onload=" in content or "onerror=" in content or "javascript:" in content:
            return False
        return True
    except Exception:
        return False

def sanitize_image(file_bytes: bytes, filename: str) -> bytes:
    try:
        ext = filename.lower().split('.')[-1]
        format_map = {'jpg': 'JPEG', 'jpeg': 'JPEG', 'png': 'PNG'}
        img_format = format_map.get(ext, 'JPEG')

        img = Image.open(io.BytesIO(file_bytes))
        
        data = list(img.getdata())
        clean_img = Image.new(img.mode, img.size)
        clean_img.putdata(data)
        
        out = io.BytesIO()
        clean_img.save(out, format=img_format)
        return out.getvalue()
    except Exception as e:
        raise ValueError(f"Image processing error: {e}")

def sanitize_csv(file_bytes: bytes) -> bytes:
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
        return file_bytes