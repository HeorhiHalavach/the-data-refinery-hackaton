from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
import pandas as pd
import io
from pypdf import PdfReader
import uvicorn

app = FastAPI(title="Data Refinery API")

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

def process_file_content(filename: str, file_bytes: bytes, content_type: str):
    if filename.endswith(('.txt', '.md')):
        text = file_bytes.decode('utf-8')
        return {"status": "success", "type": "text", "content": text}
    elif filename.endswith('.csv'):
        df = pd.read_csv(io.BytesIO(file_bytes))
        df = df.dropna(how='all')
        records = df.to_dict(orient='records')
        return {"status": "success", "type": "table", "content": records}
    elif filename.endswith('.pdf'):
        reader = PdfReader(io.BytesIO(file_bytes))
        text = ""
        for page in reader.pages:
            text += page.extract_text() + "\n"
        return {"status": "success", "type": "document", "content": text.strip()}
    return {"status": "error", "message": "Not supported"}

@app.post("/api/v1/refinery/upload")
async def upload_file(file: UploadFile = File(...)):
    file_bytes = await file.read()
    refined_data = process_file_content(file.filename, file_bytes, file.content_type)
    
    return {
        "metadata": {
            "original_filename": file.filename,
            "content_type": file.content_type,
            "size_bytes": len(file_bytes),
            "is_safe": True
        },
        "extracted_data": refined_data
    }

if __name__ == "__main__":
    uvicorn.run(app, host="127.0.0.1", port=8000)