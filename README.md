# The Data Refinery

**Frames from the demo recording — the gateway doing its three jobs.**
*Kadry z nagrania demo — brama przy trzech swoich zadaniach.*

**1. It refuses.** An executable dropped into the upload box never reaches a parser: the
extension is not on the allow-list, the file structure is recognised as an executable, and the
session is cleared instead of continued.

![Malware Blocked: unsupported extension, prohibited file structure, session cleared](docs/screens/blocked.png)

**2. A human adds the context a file cannot carry.** Classification tags, the operator's name
and a package description are attached before anything is exported — the one step deliberately
left to a person.

![Context Layer Enrichment: classification tags, operator name, package description](docs/screens/context.png)

**3. It hands back clean JSON.** `is_safe` and `sanitized` are part of the output, and the
extracted text has already lost what it should never carry: the e-mail, the phone number and
the AWS key are `[Hidden_email]`, `[Hidden_phone]`, `[Hidden_aws_key]`.

![Package Ready: final JSON with is_safe true and PII replaced by placeholders](docs/screens/package.png)

---

---------------
# POLSKA WERSJA
---------------

#  The Data Refinery — Prototyp systemu sanityzacji danych

##  O projekcie

**The Data Refinery** to bezpieczny i inteligentny gateway zaprojektowany do transformacji surowych, nieustrukturyzowanych danych (dokumentów i grafik) w ustandaryzowany, czysty format JSON, gotowy do dalszego przetwarzania. 

System opiera się na trzech głównych filarach: **bezpieczeństwie** (blokowanie złośliwych payloadów), **higienie danych** (usuwanie danych wrażliwych PII i ukrytych metadanych) oraz **strukturyzacji**.

---

##  Wideo demonstracyjne

Obejrzyj pełny przegląd naszego systemu, w tym proces transformacji danych oraz blokowanie złośliwych payloadów w czasie rzeczywistym, klikając tutaj:
**Google Drive: https://drive.google.com/file/d/1ENYEE13q0mCfhnK0wXpLpAvrH0DPHrb3/view?usp=sharing**

---

##  Stos technologiczny

* **Backend:** Python 3.12, Uvicorn, FastAPI, EasyOCR, PyPDF, Pandas, Pillow, python-magic, FastAPI TestClient, pytest.
* **Frontend:** React, Vite, CSS.
* **DevOps:** Docker, Compose, Nginx.

---

##  Kluczowe funkcje

### 1. Walidacja i bezpieczeństwo wejścia

* **Obsługiwane formaty:** W pełni obsługuje i przetwarza **PDF, TXT, CSV, MD, SVG, JPG, JPEG, PNG**.
* **Prawdziwa walidacja typu pliku:** Sprawdza rzeczywisty typ MIME na podstawie tzw. *magic numbers*, ignorując potencjalnie fałszywe lub podmienione rozszerzenia plików.
* **Zapobieganie zagrożeniom:**
    * **PDF:** Blokuje pliki zawierające kod JavaScript, `/OpenAction` oraz inne podejrzane lub złośliwe tagi.
    * **SVG:** Sanityzuje pliki pod kątem wstrzykniętych skryptów i payloadów XSS.
    * **CSV:** Zapobiega atakom typu CSV injection poprzez neutralizację formuł (wyeskejpowanie znaków `=`, `+`, `-`, `@`).
    * **TXT i MD:** Waliduje kodowanie UTF-8 i neutralizuje ukryte payloady binarne podszywające się pod zwykły tekst, zapewniając bezpieczną ekstrakcję treści.
    * **JPG, JPEG i PNG:** Usuwa ukryte metadane EXIF oraz potencjalne payloady steganograficzne, całkowicie odtwarzając obiekt obrazu przy użyciu bezpiecznego przetwarzania w bibliotece PIL.

### 2. Transformacja i higiena danych

* **Moduł tekstowy:** Automatyczna ekstrakcja treści, usuwanie szumu informacyjnego oraz normalizacja białych znaków.
* **Redakcja danych wrażliwych (PII):** Automatycznie wykrywa i maskuje dane wrażliwe, w tym adresy e-mail, numery telefonów oraz wyciekłe klucze API (OpenAI, AWS, GitHub).
* **Możliwości OCR:** Ekstrahuje tekst z plików graficznych (JPG, PNG) przy użyciu narzędzia EasyOCR.

### 3. Agregacja i Panel kontrolny (UI)

* **Interaktywny panel UI:** Interfejs w React w formie kreatora krokowego do przesyłania plików, inspekcji wyników i dodawania kontekstu.
* **Warstwa kontekstu / Wzbogacanie metadanych:** Pozwala operatorowi na dodawanie tagów klasyfikacyjnych, imienia/nazwiska recenzenta oraz opisów pakietu przed ostatecznym eksportem.
* **Ujednolicony schemat danych:** Konsoliduje oczyszczone dane, metadane i kontekst w pojedynczy, ustandaryzowany plik wynikowy JSON.

---

##  Szybki start (Docker)

Aby uruchomić całe środowisko (Frontend + Backend), wpisz poniższą komendę w głównym katalogu projektu:

```bash
docker-compose up --build
```

Gdy kontenery zostaną uruchomione, uzyskasz dostęp do:
* **Frontend UI:** http://localhost:80
* **Backend API:** http://localhost:8000
* **Dokumentacja API (Swagger):** http://localhost:8000/docs

---

##  Uruchomienie lokalne (Bez Dockera)

Jeśli wolisz uruchomić projekt lokalnie bez użycia Dockera, postępuj zgodnie z poniższymi instrukcjami.

### Wymagania wstępne

- **Python 3.12+**
- **Node.js** oraz **npm**
- Zależności systemowe dla `python-magic` i `EasyOCR` (np. `libmagic1`, `libgl1`, `libglib2.0-0` dla Linux/Ubuntu, lub ich odpowiedniki dla macOS/Windows).

### 1. Uruchomienie API (Backend)

Otwórz terminal i przejdź do katalogu `backend`:
```bash
cd backend

# Stwórz i aktywuj środowisko wirtualne (zalecane)
python -m venv venv
source venv/bin/activate  # Na systemie Windows użyj: venv\Scripts\activate

# Zainstaluj zależności Pythona
pip install -r requirements.txt

# Uruchom serwer FastAPI
uvicorn backend:app --reload
```
API backendu oraz Swagger UI będą dostępne pod adresem http://localhost:8000.

### 2. Uruchomienie Panelu UI (Frontend)

Otwórz nowe okno terminala i przejdź do katalogu `frontend`:
```bash
cd frontend

# Zainstaluj zależności Node
npm install

# Uruchom serwer deweloperski Vite
npm run dev
```
Frontend będzie dostępny pod adresem http://localhost:5173 (lub innym porcie wskazanym przez Vite w konsoli).

---

## Testowanie

Aby uruchomić testy jednostkowe backendu (obejmujące funkcje bezpieczeństwa, sanityzację tekstu i walidacje):

```bash
cd backend
pytest test_backend.py
```
*Testy obejmują: detekcję XSS w plikach SVG, blokowanie złośliwych plików PDF, sanityzację CSV oraz dokładność redakcji danych PII.*

---

-----------------
# ENGLISH VERSION
-----------------


#  The Data Refinery — Data Sanitization Prototype

##  About the Project

**The Data Refinery** is a secure and intelligent gateway designed to transform raw, unstructured data (documents and images) into a standardized, clean JSON format ready for further processing. 

The system focuses on three main pillars: **security** (preventing malicious payloads), **data hygiene** (removing PII and hidden metadata), and **structuring**.

---

##  Demo Video

Watch our full system walkthrough, including the data transformation process and live security payload blocking here:
**Google Drive: https://drive.google.com/file/d/1ENYEE13q0mCfhnK0wXpLpAvrH0DPHrb3/view?usp=sharing**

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
---

## My part in this

A team of four over one hackathon weekend; 18 of the 67 commits are mine. Mine were the
**security layer and the data that proves it works**:

- **`backend/security.py`** — the four checks the whole pitch rests on:

  | Function | What it does |
  |---|---|
  | `is_pdf_safe` | rejects a PDF containing `/JavaScript`, `/JS`, `/OpenAction` or `/Launch` |
  | `is_svg_safe` | rejects `<script`, `onload=`, `onerror=`, `javascript:` |
  | `sanitize_image` | **rebuilds the image pixel by pixel** into a fresh object, which is what actually removes EXIF and anything appended past the image data — then caps it at 1920×1080 and re-encodes |
  | `sanitize_csv_injection` | prefixes any cell starting with `=`, `+`, `-` or `@` with `'`, so a spreadsheet opens it as text instead of a formula |

- **`backend/exceptions.py`** — `SecurityThreatError`, so a file that cannot be cleaned
  **stops** instead of continuing half-processed. Every function also fails closed: handed
  something that is not `bytes`, it returns `False` rather than assuming the best.

- **`test_data/`** — the eight fixtures, including `hacked_pdf.pdf`. A security claim with no
  malicious file to point at is a slogan.

- **the documentation** — this README in both languages.

### What I would fix in my own part

- **the PDF and SVG checks are substring matches.** They catch the payloads a demo throws at
  them and would miss an entity-encoded `javascript:` or a tag hidden inside a compressed PDF
  object stream. A real gateway parses the file structure instead of searching the bytes;
- **the PDF test is missing its other half.** `test_is_pdf_safe` only asserts that a malicious
  PDF is rejected — nothing asserts a clean one passes, and the variable holding the malicious
  bytes is even named `safe_pdf`. A version of `is_pdf_safe` that returned `False` for
  *everything* would keep that test green, which means the test does not yet prove the check
  works.
