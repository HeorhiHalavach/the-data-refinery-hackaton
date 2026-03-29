#  The Data Refinery — Data Sanitization Prototype

##  About the Project
**The Data Refinery** is a secure and intelligent gateway designed to transform raw, unstructured data (documents and images) into a standardized, clean JSON format ready for further processing. 

The system focuses on three main pillars: **security** (preventing malicious payloads), **data hygiene** (removing PII and hidden metadata), and **structuring**.

---

##  Demo Video
Watch our full system walkthrough, including the data transformation process and live security payload blocking here:
**[Link to YouTube / Google Drive]**

---

##  Tech Stack

* **Backend:** Python 3.12, Uvicorn, FastAPI, EasyOCR , PyPDF, Pandas, Pillow, python-magic, FastAPI TestClient, pytest.
* **Frontend:** React , Vite, CSS.
* **DevOps:** Docker,Compose, Nginx.

---

##  Key Features

### 1. Validation & Input Security
* **Supported Formats:** Fully supports and processes **PDF, TXT, CSV, MD, SVG, JPG, JPEG, PNG**.
* **True File Type Validation:** Validates the actual MIME type using magic numbers, ignoring potentially fake or spoofed file extensions.
* **Threat Prevention:**
    * **PDF:** Blocks files containing JavaScript, `/OpenAction`, and other suspicious or malicious tags.
    * **SVG:** Sanitizes files by checking for injected scripts and XSS payloads.
    * **CSV:** Prevents CSV injection attacks by neutralizing formulas (escaping `=`, `+`, `-`, `@`).
    * **TXT & MD:** Validates UTF-8 encoding and neutralizes hidden binary payloads disguised as plain text, ensuring safe content extraction.
    * **JPG, JPEG & PNG:** Removes hidden EXIF metadata and potential steganography payloads by completely recreating the image object using secure PIL processing.

### 2. Data Transformation & Hygiene
* **Text Module:** Automatic content extraction, information noise reduction, and whitespace normalization.
* **Sensitive Data Redaction (PII):** Automatically detects and masks sensitive data, including emails, phone numbers, and leaked API keys (OpenAI, AWS, GitHub).
* **OCR Capabilities:** Extracts text from image files (JPG, PNG) using EasyOCR.

### 3. Aggregation & Control Panel (UI)
* **Interactive Wizard UI:** A step-by-step React interface for uploading, inspecting results, and adding context.
* **Context Layer / Metadata Enrichment:** Allows the human operator to append classification tags, reviewer names, and package descriptions before the final export.
* **Unified Data Schema:** Consolidates the sanitized data, metadata, and context into a single, standardized JSON output.

---

##  Quick Start (Docker)

To spin up the entire stack (Frontend + Backend), run the following command in the root directory:

```bash
docker-compose up --build
```

Once the containers are running, you can access:
* **Frontend UI:** http://localhost:80
* **Backend API:** http://localhost:8000
* **API Documentation (Swagger):** http://localhost:8000/docs

---

##  Local Setup (Without Docker)

If you prefer to run the project locally without Docker, follow these steps.

### Prerequisites
- **Python 3.12+**
- **Node.js** & **npm**
- System dependencies for `python-magic` and `EasyOCR` (e.g., `libmagic1`, `libgl1`, `libglib2.0-0` on Linux/Ubuntu, or equivalent packages for macOS/Windows).

### 1. Start the Backend API
Open a terminal and navigate to the `backend` directory:
```bash
cd backend

# Create and activate a virtual environment (recommended)
python -m venv venv
source venv/bin/activate  # On Windows use: venv\Scripts\activate

# Install Python dependencies
pip install -r requirements.txt

# Run the FastAPI server
uvicorn backend:app --reload
```
The backend API and Swagger UI will be available at http://localhost:8000.

### 2. Start the Frontend UI
Open a new terminal window and navigate to the `frontend` directory:
```bash
cd frontend

# Install Node dependencies
npm install

# Start the Vite development server
npm run dev
```
The frontend will be available at http://localhost:5173 (or the port specified by Vite in your console).

---

##  Testing

To run the backend unit tests (covering security functions, text sanitization, and validations):

```bash
cd backend
pytest test_backend.py
```
*Tests cover: XSS detection in SVGs, malicious PDF blocking, CSV sanitization, and the accuracy of PII redaction.*

---

