# Face Blur Detection — Privacy Protection System

This repository implements a face detection and blurring system for images. The backend is written in Rust using Axum and Tokio; the frontend uses React (Vite) and face-api.js for client-side face detection. All face detection and blurring is performed in the browser using the Tiny Face Detector model.

Table of contents
1. Abstract
2. Introduction
3. Technology stack
4. Project structure
5. Backend overview
6. Frontend overview
7. API
8. Setup and run
9. Troubleshooting
10. Future work
11. License

## 1. Abstract

Face Blur Detection is designed to automatically detect faces in images and video frames and apply a blur filter to protect privacy. The project demonstrates a modular architecture, clear separation of concerns, and a functional-programming-inspired approach to pipeline design.

## 2. Introduction

Problem statement:
- Need to protect personal privacy in shared images.
- Processing must be accurate and reliable.

Objectives:
- Provide reliable face detection and per-face blurring.
- Maintain a simple backend and a responsive frontend.
- Perform all detection client-side for privacy.

## 3. Technology stack

- Backend: Rust, Axum, Tokio
- Frontend: React, Vite, Tailwind CSS
- Face detection (frontend): face-api.js (TinyFaceDetector)
- Serialization: Serde
- HTTP & CORS middleware: tower-http

## 4. Project structure

Top-level layout:

```
face-blur-detection/
├── backend/
│   ├── src/
│   │   ├── main.rs
│   │   ├── errors.rs
│   │   └── routes.rs
│   └── Cargo.toml
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── hooks/useImageProcessor.jsx
│   │   └── components/...
│   ├── public/models/
│   └── package.json
└── README.md
```

## 5. Backend overview

The backend provides a simple health check endpoint. It is minimal by design as all face detection and processing occurs client-side.

Key modules:
- `main.rs`: application bootstrap and HTTP server
- `errors.rs`: custom error types and HTTP response mapping
- `routes.rs`: API endpoints (`/api/health`)

## 6. Frontend overview

The frontend provides an image upload interface with client-side face detection and blurring.

Important files:
- `hooks/useImageProcessor.jsx`: loads TinyFaceDetector, runs detection, and applies per-face blurring on a canvas.
- `components/upload/*`: upload UI, preview, and download components.

Design notes:
- The frontend loads TinyFaceDetector models from `public/models/` and uses a conservative detection threshold to minimize false positives.
- All processing happens in the browser for maximum privacy.

## 7. API

### GET /api/health

Returns service health information.

Response example:

```json
{ "status": "ok" }
```

## 8. Setup and run

Prerequisites:

- Rust (rustup + cargo)
- Node.js (v18+)
- npm or pnpm

Installation and development:

```powershell
git clone <repo-url>
cd face-blur-detection

# Backend
cd backend
cargo build --release

# Frontend
cd ../frontend
npm install
npm run dev
```

Run the services:

Terminal A (backend):

```powershell
cd backend
cargo run --release
# server listens on http://127.0.0.1:3000
```

Terminal B (frontend):

```powershell
cd frontend
npm run dev
# dev server typically available at http://localhost:5173
```

## 9. Troubleshooting

- Port in use: change `PORT` environment variable or stop the occupying process.
- Frontend model loading: ensure `public/models/` contains Tiny Face Detector model files.
- CORS: confirm backend allows requests from frontend origin during development.

## 10. Future work

- Add batch processing for multiple images.
- Implement video file upload and processing.
- Add additional blur effects and customization options.
- Optimize detection performance for larger images.

## 11. License

This project is released under the MIT License.

---

If you want further edits (e.g., shorten sections, add architecture diagrams, or change wording to English), tell me which parts to adjust.
# FACE-BLUR-DETECTION
