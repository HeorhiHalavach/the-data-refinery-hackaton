from fastapi import FastAPI, UploadFile, File
import pandas as pd
import io
from pypdf import PdfReader
import easyocr
import magic
from fastapi.middleware.cors import CORSMiddleware # Исправлен импорт


app = FastAPI(title="Data Refinery API")
# Инициализация OCR (лучше вынести за пределы функций, как у тебя и сделано)
ai_reader = easyocr.Reader(["en", "pl", "de"])
# ИСПРАВЛЕННЫЙ БЛОК CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # Разрешаем всем (для хакатона это ок)
    allow_credentials=True,
    allow_methods=["*"], # Разрешаем POST, GET и т.д.
    allow_headers=["*"],
)

def process_file_content(filename: str, file_bytes: bytes, true_mime: str):
    if true_mime == "text/plain" and not filename.endswith(".csv"):
        text = file_bytes.decode('utf-8')
        return {"status": "success", "type": "text", "content": text}
    elif true_mime == 'text/csv' or (true_mime == 'text/plain' and filename.endswith('.csv')):
        df = pd.read_csv(io.BytesIO(file_bytes))
        df = df.dropna(how='all')
        records = df.to_dict(orient='records')
        return {"status": "success", "type": "table", "content": records}

    elif true_mime == 'application/pdf':
        reader = PdfReader(io.BytesIO(file_bytes))
        text = ""
        for page in reader.pages:
            text += page.extract_text() + "\n"
        return {"status": "success", "type": "document", "content": text.strip()}
    elif true_mime in ('image/jpeg', 'image/png', 'image/jpg'):
        result = ai_reader.readtext(file_bytes)
        done_text = ""
        for i in result:
              piece_of_text = i[1]
              done_text += piece_of_text + " "
        return {"status": "success", "type": "image", "content": done_text.strip()}
    return {"status": "error", "message": f"Unsupported type of file: {true_mime}"}

@app.post("/api/v1/refinery/upload")
async def upload_file(file: UploadFile = File(...)):
    file_bytes = await file.read()
    true_mime = magic.from_buffer(file_bytes[:2048], mime=True)

    allowed_mimes = ['application/pdf', 'text/csv', 'text/plain', 'image/jpeg', 'image/png', 'image/jpg']

    if true_mime not in allowed_mimes:
        return {
            "status": "error",
            "message": f"Security Alert:Prohibited type of file.File might be corrupted with malware: {true_mime}"
        }
    else:
        refined_data = process_file_content(file.filename, file_bytes, true_mime)

    standardized_response = {
        "metadata": {
            "original_filename": file.filename,
            "content_type": true_mime,
            "size_bytes": len(file_bytes),
            "is_safe": True
        },
        "extracted_data": refined_data
    }

    return standardized_response
