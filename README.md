# Document Categorization System

## Overview

This project is an automatic text classification application developed for the "Information and Technical Support of Software" course (Module 1, Task 1). It utilizes Natural Language Processing (NLP) and a Naive Bayes machine learning algorithm to classify official Ukrainian documents into specific operational categories.

## Features

- **Machine Learning & NLP:** Automatically classifies documents (e.g., Orders, Acts, Statements, Charters) using a custom Ukrainian stemmer algorithm.
- **Model Persistence:** The trained classification model is saved to the filesystem (`model.json`) for instant loading upon subsequent server starts.
- **Graphical User Interface:** A responsive React-based frontend tailored for inexperienced users, featuring dynamic theme switching (Light/Dark).
- **Validation & Error Handling:** Comprehensive input validation and asynchronous error handling middleware to prevent application crashes.
- **System Logging:** Application actions and fatal errors are systematically recorded into external `.log` files.
- **External Configuration:** Centralized application settings (server ports, file paths, UI configuration, application version) are managed via a root `config.json` and backend `.env` files.

## Tech Stack

- **Backend:** Node.js, Express, `natural`
- **Frontend:** React, Vite
- **Architecture:** ECMAScript Modules (ESM), Higher-Order Functions (HOF)

## Installation and Setup

### 1. Configuration

Verify that the `config.json` file is present in the root directory.
Navigate to the `backend` directory and create a `.env` file:
NODE_ENV=development
PORT=3000
CORS_ORIGIN=http://localhost:5173

### 2. Backend Initialization

cd backend
npm install
npm run dev

### 3. Frontend Initialization

Open a new terminal window:
cd frontend
npm install
npm run dev

## Task 2: Testing and Bug Fixing

- Performed functional testing (Normal, Boundary, Exceptional cases).
- Found and fixed a critical bug (BUG-001) where the frontend failed to handle HTTP 500 errors properly via the native `fetch` API.
- Added Native Node.js Unit Tests for the custom Ukrainian Stemming algorithm (`node --test`).

## Task 4: Software Enhancement (v1.1.0) & Regression Testing

- New Module: Added comprehensive file upload support to automate the extraction of text from physical .txt and .docx documents.
- Architecture Update: Integrated multer for memory buffering and mammoth.js for XML text extraction, decoupled via the Express middleware pattern.
- UI Enhancements: Transitioned to a Tabbed interface and implemented a Drag-and-Drop dropzone.
- Fix / UX Protection: Implemented an automatic input-locking mechanism that disables the manual text area when a file is selected, effectively preventing conflicting multi-source data submissions.
- Testing: Conducted full functional testing on the new module and successful regression testing, confirming 100% backward compatibility for manual text input features.
