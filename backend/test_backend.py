import io
from PIL import Image
import random
import string
import pytest
from fastapi.testclient import TestClient
from backend import app, sensitive_data, info_noise_removal
from security import is_svg_safe, is_pdf_safe, sanitize_csv_injection, sanitize_image
from exceptions import SecurityThreatError

client = TestClient(app)

def generate_random_string(length=50):
    pool = string.ascii_letters + string.digits + string.punctuation + " \n\t"

    return ''.join(random.choice(pool) for _ in range(length))



def test_info_noise_removal():
    iterations = 100
    
    for i in range(iterations):
        random_text = generate_random_string(50)
        
        try:
            cleaned_noises = info_noise_removal(random_text)
            assert isinstance(cleaned_noises, str)
            
        except Exception as e:
            pytest.fail(f"CRASH in info_noise_removal at iteration {i}! \nInput data: {repr(random_text)}\nError: {e}")

def test_info_noise_removal_errors():
    assert info_noise_removal(None) == ""
    assert info_noise_removal("") == ""
    
    with pytest.raises(TypeError):
        info_noise_removal(12345)
        
    with pytest.raises(TypeError):
        info_noise_removal(["list", "of", "strings"])



def test_sensitive_data_redaction():
    iterations = 100
    
    for i in range(iterations):
        random_text = generate_random_string(50)
        
        try:
            cleaned_secrets = sensitive_data(random_text)
            assert isinstance(cleaned_secrets, str)
            
        except Exception as e:
            pytest.fail(f"CRASH in sensitive_data at iteration {i}! \nInput data: {repr(random_text)}\nError: {e}")

def test_sensitive_data_redaction_errors():
    import pytest
    
    with pytest.raises(TypeError):
        sensitive_data(None)
        
    with pytest.raises(TypeError):
        sensitive_data(9876543210)
        
    with pytest.raises(TypeError):
        sensitive_data(["admin@mail.com", "+48123456789"])



def test_is_svg_safe():
    safe_svg = b'<svg width="100" height="100"><circle cx="50" cy="50" r="40" /></svg>'
    assert is_svg_safe(safe_svg) == True
    
    malicious_svg = b'<svg><script>alert("Hacked!");</script></svg>'
    assert is_svg_safe(malicious_svg) == False

def test_is_svg_safe_errors():
    assert is_svg_safe(None) == False
    assert is_svg_safe(12345) == False
    assert is_svg_safe(["<svg></svg>"]) == False



def test_is_pdf_safe():
    safe_pdf = b'%PDF-1.4 \n /JavaScript (app.alert("XSS");)'
    assert is_pdf_safe(safe_pdf) == False

def test_is_pdf_safe_errors():
    assert is_pdf_safe(None) == False
    assert is_pdf_safe(12345) == False
    assert is_pdf_safe(["%PDF-1.4"]) == False



def test_api_rejects_unsupported_extensions():
    files = {'file': ('virus.exe', b'fake binary data', 'application/x-msdownload')}
    
    response = client.post("/api/v1/refinery/upload", files=files)
    
    data = response.json()
    assert data["status"] == "error"
    assert "Unsupported extension" in data["message"]
    assert data["security_scan"]["is_safe"] == False

def test_api_upload_errors():
    response_no_file = client.post("/api/v1/refinery/upload")
    
    assert response_no_file.status_code == 422

    files_empty = {'file': ('empty.txt', b'', 'text/plain')}
    response_empty = client.post("/api/v1/refinery/upload", files=files_empty)
    
    data_empty = response_empty.json()
    assert data_empty["status"] == "error"
    assert "Your file is empty" in data_empty["message"]
    assert data_empty["security_scan"]["is_safe"] == False



def test_sanitize_image():
    img = Image.new('RGB', (100, 100), color='red')
    img_byte_arr = io.BytesIO()
    img.save(img_byte_arr, format='JPEG')
    real_image_bytes = img_byte_arr.getvalue()

    sanitized_bytes = sanitize_image(real_image_bytes, 'image/jpeg')
    
    assert isinstance(sanitized_bytes, bytes)
    assert len(sanitized_bytes) > 0

def test_sanitize_image_errors():

    fake_image_bytes = b"This is a fake image containing malicious script"
    with pytest.raises(SecurityThreatError):
        sanitize_image(fake_image_bytes, 'image/jpeg')
        
    with pytest.raises(SecurityThreatError):
        sanitize_image(None, 'image/jpeg')
        
    with pytest.raises(SecurityThreatError):
        sanitize_image(["fake_image_data"], 'image/jpeg')



def test_sanitize_csv_injection():
    csv_content = b"Name,Comment\nAlice,=cmd|'/C calc'!A0\nBob,+100-200"
    sanitized = sanitize_csv_injection(csv_content)
    
    assert b"'=cmd|'/C calc'!A0" in sanitized
    assert b"'+100-200" in sanitized

def test_sanitize_csv_injection_errors():
    with pytest.raises(SecurityThreatError):
        sanitize_csv_injection(None)
        
    with pytest.raises(SecurityThreatError):
        sanitize_csv_injection("Name,Comment\nTest,Test")
        
    invalid_utf8_bytes = b'\xff\xfe\x00\x00\x99\x99'
    with pytest.raises(SecurityThreatError):
        sanitize_csv_injection(invalid_utf8_bytes)