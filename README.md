# AGROZAP

AGROZAP is a full-stack agriculture platform with:
- a React frontend for farmer workflows (GIS view, soil insights, disease/pest scanning, AI advisory, weather, shopping/rental flows), and
- a Django REST backend for authentication, land data APIs, ML inference, and chatbot-style LLM responses.

The current implementation is a prototype-style product that combines real API integrations, local/static datasets, and AI-assisted recommendations.

## Why AGROZAP Is Different (Quick Pitch)

AGROZAP is different because it is not just an advisory app, not just a disease detector, and not just a dashboard. It is an end-to-end decision platform for farmers that combines field context, image intelligence, AI reasoning, and actionable next steps in a single workflow.

In one place, a user can:
- capture farm context (location + soil + vegetation),
- diagnose disease and pests from images,
- receive AI-guided recommendations based on structured farm data,
- evaluate crop suitability and weather risk,
- generate reports and move toward procurement decisions.

This integration-first approach is AGROZAP's core differentiation.

## Project Structure

- `agrozap/dashboard-frontend` - React + Vite client app
- `agrozap/agri_backend` - Django backend APIs

## What The Project Does

AGROZAP helps users:
- register/login with mobile + Aadhaar-based account fields,
- inspect farm/plot context (location, NPK, moisture, pH, temperature, NDVI/NDMI),
- run plant disease and insect image predictions,
- get AI-generated analysis and treatment suggestions,
- view weather-aware fertilizer/pesticide guidance,
- see crop suitability scoring,
- generate PDF reports,
- browse agro product categories and labor/device rental-style screens.

## Architecture Overview

### Frontend Architecture (`dashboard-frontend`)

- Framework: React 19 with Vite
- Routing: `react-router-dom`
- Core screens:
  - Home / About / Items
  - Login / Signup
  - Dashboard (main intelligence workspace)
  - Image Scope (crop-by-scope workflow)
  - GIS Analysis (interactive map gallery)
  - User list and payment/rent-style flows
- UI/data libraries:
  - `axios` for HTTP
  - `recharts` for NPK chart visualization
  - `i18next` + `react-i18next` for multilingual UI (English/Hindi/Tamil)
  - `jspdf` + `html2canvas` for downloadable PDFs
- Data sources used by UI:
  - local `geo_data.json` plot dataset
  - browser geolocation + localStorage
  - WeatherAPI forecast API
  - Mappls + OSM geocoding
  - backend endpoints for ML and LLM outputs

### Backend Architecture (`agri_backend`)

- Framework: Django 5 + Django REST Framework
- Auth:
  - Custom `User` model (`contact_number` as `USERNAME_FIELD`)
  - JWT via `rest_framework_simplejwt`
- Installed domain apps:
  - `users` - auth/register/login
  - `land_details` - land metadata create/search APIs
  - `plant_disease_detection` - plant disease inference endpoint
  - `insect_model` - insect classification endpoint
  - `ollama_integration` - LLM prompt/response API with cloud-first + local fallback
- ML stack:
  - PyTorch, torchvision, timm, albumentations, OpenCV, NumPy, pandas
- Persistence:
  - SQLite (`db.sqlite3`)

### Runtime Flow

1. User interacts with dashboard UI.
2. Frontend gathers location and selects/loads plot context (static + geocoded values).
3. Disease/insect images are uploaded to backend ML endpoints.
4. Prediction labels are returned.
5. Frontend sends prompt(s) to `/api/ollama/ask-ollama/` to generate:
   - disease explanations,
   - insect explanations,
   - combined treatment suggestions,
   - farm insight summaries,
   - crop suitability text (parsed client-side to scores).
6. User exports dashboard or audit report PDF.

## Backend API Endpoints

Base Django includes:
- `/` - health/welcome JSON

User/auth:
- `POST /api/user/register/`
- `POST /api/user/login/`

ML inference:
- `POST /api/plant/predict/` (multipart image)
- `POST /api/insect/predict/` (multipart file)

LLM:
- `POST /api/ollama/ask-ollama/` (JSON with `question`)

Land details:
- `POST /api/land/land-details/`
- `GET /api/land/land-details/search/?plot_id=...&soil_type=...`

## Feature Inventory (Implemented)

### 1) Authentication & User Model

- Signup with `name`, `contact_number`, `aadhar_card`, `password`
- Login with `contact_number` + `password`
- JWT access/refresh token response from backend
- Frontend stores tokens in localStorage

### 2) GIS + Location Intelligence

- Browser geolocation support
- Text-based location search with Mappls geocoder fallback to OSM
- Selected coordinates and location persisted in localStorage
- Embedded Mappls map with marker update behavior
- Plot details panel showing:
  - Plot ID
  - Location label
  - Lat/Lon
  - NDVI/NDMI
  - Remarks

### 3) Soil & Farm Health Visualization

- Soil type widget
- pH widget with badge logic (acidic/alkaline/optimal)
- Moisture widget with status logic
- Temperature widget with status logic
- NPK bar chart for selected plot
- NPK interpretation blocks with threshold-based status and recommendations

### 4) Weather-Based Advisory

- Date-based weather forecast request
- Uses current/saved farm location
- Displays condition, icon, average temperature, humidity, rain expectation
- Generates rain-aware fertilizer/pesticide caution text

### 5) Plant Disease Detection

- Image upload + preview
- Upload progress state
- Backend CNN inference endpoint call
- Prediction result display
- Optional AI explanation generated through chatbot API

### 6) Insect Classification

- Image upload + preview
- Upload progress state
- Backend ViT-based inference endpoint call
- Predicted insect class display
- Optional AI explanation generated through chatbot API

### 7) Combined Treatment Suggestions

- After disease + insect predictions, frontend asks LLM for integrated treatment advice
- Suggestions rendered with formatted text output

### 8) AI Farm Advisor

- Prompt built from current plot data (soil, NPK, moisture, pH, NDVI)
- Returns concise expert guidance from LLM endpoint
- Supports language-conditioned responses (EN/HI/TA prompts)

### 9) Crop Suitability Index

- LLM prompt requests suitability for Rice, Wheat, Sugarcane, Maize, Cotton
- Client parses text response into crop scores and reasons
- Renders per-crop progress bars and reason lines

### 10) Report Generation

- Dashboard export to PDF via HTML capture
- Dedicated “Generate Audit” PDF with:
  - farm identity
  - NPK snapshot
  - suitability summary
  - AI recommendations

### 11) Multilingual UI

- i18n for English, Hindi, Tamil
- Dashboard labels and recommendation helper strings translated

### 12) Floating Agri Assistant Chatbot

- Collapsible chat widget on app routes
- Sends optimized concise prompt format to `/api/ollama/ask-ollama/`
- Renders markdown-style emphasis/bullets in chat responses

### 13) Image Scope Workflow

- Scope overlay over base farm image
- Directional movement control for crop region capture
- Capture/upload per target type (Plant/Pest)
- Batch analysis and consolidated recommendations

### 14) GIS Analysis Gallery

- Multi-map analysis cards (land cover, geology, NDVI, NDMI, topology, IR)
- Zoom controls and hotspot overlays
- Mouse-driven coordinate/value tooltip simulation

### 15) Commerce/Service UI Modules

- Product/service category cards with farm marketplace redirection
- Device user/rental listing page
- Payment summary page with dynamic total

## Tech Stack

Frontend:
- React 19, Vite, React Router
- Axios, Recharts
- i18next + react-i18next
- jsPDF + html2canvas
- Ant Design (dependency present)

Backend:
- Django, DRF, SimpleJWT, CORS headers
- PyTorch ecosystem, timm, OpenCV, Albumentations
- requests, ollama, python-dotenv
- SQLite

## Local Setup

## 1) Backend

From `agrozap/agri_backend`:

```bash
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver 8080
```

## 2) Frontend

From `agrozap/dashboard-frontend`:

```bash
npm install
npm run dev
```

Open the Vite URL shown in terminal (typically `http://localhost:5173`).

## Environment Notes

The backend reads Ollama/cloud settings from `.env`:
- cloud API key / URL / model for remote chat
- if cloud call fails, it falls back to local Ollama (`llama3`)

## Comparison With Similar Apps

Compared with common agriculture apps, AGROZAP combines more modules into one flow:

- **Vs pure weather apps** (weather + alerts only): AGROZAP adds disease and pest image inference plus treatment suggestions.
- **Vs marketplace-first agri apps** (input buying focus): AGROZAP adds field intelligence (NPK, GIS context, AI analysis, crop suitability).
- **Vs satellite/GIS dashboards** (spatial analytics focus): AGROZAP adds practical farmer actions like image-based diagnosis, advisory text, and report export.
- **Vs standalone disease classifier tools** (single ML function): AGROZAP includes disease + insect together, then follows up with integrated recommendation generation.
- **Vs chatbot-only advisory tools** (LLM Q&A only): AGROZAP grounds prompts using plot and sensor-like values (soil type, NPK, moisture, pH, NDVI/NDMI, location).

## AGROZAP Novelty

What is comparatively novel in this project:

- **Unified decision loop in one UI:** detect (image ML) -> interpret (LLM report) -> recommend (inputs/treatment) -> document (PDF).
- **Dual diagnosis pipeline:** plant disease and insect prediction are both first-class flows and can be merged into a single recommendation response.
- **Context-aware AI prompting:** farm advisory is generated from structured agronomic attributes instead of generic chat queries.
- **Localization for farmer usability:** multilingual experience (English/Hindi/Tamil) integrated directly in the core dashboard.
- **Action bridge from analytics to procurement:** recommendations can flow into product discovery/purchase paths (FarmKart link-outs).
- **Operational + presentation outputs together:** real-time decision cards plus downloadable audit/report documents for record-keeping.

## Talking Points For Project Coordinators (College Presentation)

Use these points during project review/demo:

- **Problem relevance:** Farmers often use disconnected tools for weather, diagnosis, and recommendations; AGROZAP unifies these tasks.
- **Academic value:** Demonstrates full-stack engineering (`React + Django`) with applied ML, geospatial workflows, API orchestration, and multilingual UX.
- **Innovation angle:** Moves beyond single-model prediction by combining ML outputs with context-aware LLM-based reasoning.
- **User impact:** Designed for practical farmer decisions, not only technical model output; includes recommendation and report layers.
- **Scalability potential:** Architecture can evolve into district/state-level deployments with stronger data pipelines and model retraining.
- **Interdisciplinary contribution:** Integrates computer science, agriculture domain logic, and human-centered product design.

## Report Content You Can Reuse

### 1) Proposed Project Statement

AGROZAP is an AI-enabled smart agriculture decision support platform that integrates geospatial context, crop health image analysis, weather intelligence, and multilingual advisory generation to help farmers make timely, data-driven interventions for improved yield and reduced crop risk.

### 2) Objectives

- Build a unified platform for crop health and farm decision support.
- Detect plant diseases and insect threats using image-based inference.
- Generate context-aware recommendations using agronomic and environmental inputs.
- Provide accessible multilingual guidance for diverse farmer groups.
- Export structured reports for monitoring and documentation.

### 3) Methodology Summary

- **Data Layer:** Uses plot-level GIS/static data, location search, and weather APIs.
- **Inference Layer:** Runs disease and insect predictions using trained PyTorch models.
- **Reasoning Layer:** Uses LLM prompts grounded in farm attributes for insights and suggestions.
- **Interaction Layer:** Dashboard visualizations, map components, chatbot, and report generation.
- **Output Layer:** Actionable advisories, compatibility scores, and downloadable PDF reports.

### 4) Key Contributions

- End-to-end integration of GIS + ML + LLM + reporting in one workflow.
- Combined disease-pest diagnosis followed by integrated treatment suggestions.
- Multilingual agriculture advisory interface in a modern web app.
- Practical bridge between analysis and procurement/service decisions.

### 5) Expected/Observed Outcomes

- Faster diagnosis-to-action cycle for crop issues.
- Better-informed fertilizer/pesticide usage through weather and context checks.
- Improved documentation of field decisions through generated reports.
- Increased usability for non-English users via multilingual support.

### 6) Future Scope (For Final Report)

- Replace hardcoded keys with secure secret management and role-based access.
- Add model confidence scoring and explainability for predictions.
- Integrate IoT live sensor streams instead of only static/mock values.
- Add offline/mobile-first mode for rural connectivity constraints.
- Validate with field trials and collect measurable agronomic impact metrics.

## Known Limitations / Risks In Current Codebase

- Contains hardcoded API keys and service URLs in frontend/backend source.
- Dev-oriented CORS setup allows all origins.
- `DEBUG=True` and SQLite are dev defaults.
- Some UI sections are static/demo-style and not fully wired end-to-end.
- Mixed backend ports appear across files in older/newer auth components.
- Significant `node_modules` and `venv` directories are included in project tree.

## Suggested Next Improvements

- Move all secrets and keys to environment variables.
- Add proper auth guards and token refresh handling in frontend.
- Add backend validation/error schemas and standardized API contracts.
- Add tests for ML endpoints and critical dashboard flows.
- Add production deployment config (gunicorn/uvicorn, static/media, CORS allowlist).
- Separate prototype pages from production workflows for maintainability.

