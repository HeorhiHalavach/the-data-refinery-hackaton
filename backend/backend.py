from fastapi import FastAPI, UploadFile, File, Form
import pandas as pd
import io
from pypdf import PdfReader
import easyocr
import magic
from starlette.middleware.cors import CORSMiddleware
from security import *
import re
import uuid
from datetime import datetime, timezone
from exceptions import SecurityThreatError, security_exception_handler

app = FastAPI(title="Data Refinery API")
ai_reader = easyocr.Reader(["en", "pl", "de", "fr"])
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.add_exception_handler(SecurityThreatError, security_exception_handler)

def sensitive_data(text: str) -> str:
    text = re.sub(r'sk-[A-Za-z0-9\-_]{32,}', '[Hidden_openai_key]', text)
    text = re.sub(r'AKIA[0-9A-Z]{16}', '[Hidden_aws_key]', text)
    text = re.sub(r'gh[pousr]_[A-Za-z0-9_]{36}', '[Hidden_github_key]', text)
    text = re.sub(r"[\w\.-]+@[\w\.-]+\.\w+", "[Hidden_email]", text)
    text = re.sub(r'\+?\d{10,12}', '[Hidden_phone]', text)
     
    return text
def info_noise_removal(text: str) -> str:
    if not text:
        return ""
    text = re.sub(r'[\x00-\x08\x0b\x0c\x0e-\x1f\x7f-\x9f]', '', text)
    text = re.sub(r'[ \t]+', ' ', text)
    text = re.sub(r'\n{3,}', '\n\n', text)
    return text.strip()
def process_file_content(filename: str, file_bytes: bytes, true_mime: str):
    if true_mime == 'application/x-empty':
        raise SecurityThreatError("Your file is empty.")

    if true_mime == "text/plain" and not filename.endswith(".csv"):
        text = file_bytes.decode('utf-8')
        return {"status": "success", "type": "text", "content": text}

    if true_mime == 'text/csv' or (true_mime == 'text/plain' and filename.endswith('.csv')):
        df = pd.read_csv(io.BytesIO(file_bytes))
        df = df.dropna(how='all')
        records = df.to_dict(orient='records')
        return {"status": "success", "type": "table", "content": records}

    if true_mime == 'application/pdf':
        reader = PdfReader(io.BytesIO(file_bytes))
        text = ""
        for page in reader.pages:
            text += page.extract_text() + "\n"
        return {"status": "success", "type": "document", "content": text.strip()}

    if true_mime in ('image/jpeg', 'image/png', 'image/jpg'):
        result = ai_reader.readtext(file_bytes)
        done_text = ""
        for i in result:
            piece_of_text = i[1]
            done_text += piece_of_text + " "
        return {"status": "success", "type": "image", "content": done_text.strip()}

    if true_mime == 'image/svg+xml':
        text = file_bytes.decode('utf-8', errors='ignore')
        return {"status": "success", "type": "vector_graphics", "content": text}

    raise SecurityThreatError(f"Unsupported type of file: {true_mime}")

@app.post("/api/v1/refinery/upload")
async def upload_file(file: UploadFile = File(...), operator_context: str = Form(None)):
    allowed_extensions = ('.pdf', '.txt', '.md', '.csv', '.svg', '.jpg', '.jpeg', '.png')

    if not file.filename.lower().endswith(allowed_extensions):
        raise SecurityThreatError(f"Unsupported extension. Allowed: {allowed_extensions}")

    file_bytes = await file.read()
    allowed_mimes = ['application/pdf', 'text/csv', 'text/plain', 'image/jpeg', 'image/png', 'image/jpg', 'text/txt', 'text/md', 'application/x-empty', 'image/svg+xml']
    true_mime = magic.from_buffer(file_bytes[:2048], mime=True)

    if true_mime not in allowed_mimes:
        raise SecurityThreatError(f"Security Alert: Prohibited type of file. File might be corrupted with malware: {true_mime}")

    try:
        if true_mime == 'application/pdf':
            if not is_pdf_safe(file_bytes):
                raise SecurityThreatError("Malicious PDF detected")

        elif true_mime == 'image/svg+xml':
            if not is_svg_safe(file_bytes):
                raise SecurityThreatError("XSS in SVG detected")

        elif true_mime in ('image/jpeg', 'image/png', 'image/jpg'):
            file_bytes = sanitize_image(file_bytes, true_mime)

        elif true_mime == 'text/csv' or (true_mime == 'text/plain' and file.filename.endswith('.csv')):
            file_bytes = sanitize_csv_injection(file_bytes)

    except SecurityThreatError:
        raise
    except Exception as e:
        raise SecurityThreatError(f"Sanitization failed: {str(e)}")

    refined_data = process_file_content(file.filename, file_bytes, true_mime)

    if "content" in refined_data and isinstance(refined_data["content"], str):
        cleaned_text = info_noise_removal(refined_data["content"])
        refined_data["content"] = sensitive_data(cleaned_text)

    standardized_response = {
        "metadata": {
            "uuid": str(uuid.uuid4()),
            "date_and_time": datetime.now(timezone.utc).isoformat(),
            "original_filename": file.filename,
            "content_type": true_mime,
            "size_bytes": len(file_bytes),
            "operator_context": operator_context,
            "is_safe": True,
            "sanitized": True
        },
        "extracted_data": refined_data
    }

    return standardized_response