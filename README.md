# Healthcare Portal Backend

## Overview

This is the backend service for the Healthcare Portal application built using Node.js, Express, TypeScript, MongoDB, and JWT Authentication.

---

## Features

* Admin/User Login
* Client Login
* JWT Authentication
* Refresh Token Support
* Request/Response Encryption
* Role-Based Access Control (RBAC)
* Client Management
* Search and Filter Clients
* View Client Details
* Health Report Management
* CSV Report Upload
* MongoDB Integration

---

## Tech Stack

* Node.js
* Express.js
* TypeScript
* MongoDB
* Mongoose
* JWT
* Multer
* CSV Parser
* CryptoJS

---

## Installation

### Clone Repository

```bash
git clone <repository-url>
cd HealthCare-be
```

### Install Dependencies

```bash
npm install
```

### Create Environment File

Create a `.env` file in the project root.

```env
PORT=5000

MONGO_URI=<your-mongodb-uri>

JWT_SECRET=<your-access-secret>

JWT_REFRESH_SECRET=<your-refresh-secret>

SECRET_KEY=<your-encryption-secret>
```

### Run Development Server

```bash
npm run dev
```

### Build Project

```bash
npm run build
```

### Run Production Build

```bash
npm start
```

---

## Import Initial Dataset

Place the healthcare dataset Excel file in the project root.

Run:

```bash
npm run seed
```

This will:

* Import Clients
* Import Reports
* Generate Default Passwords

Default Client Password:

```txt
Test@123
```

---

## API Features

### Authentication

* User Login
* Client Login
* Refresh Token

### Client Management

* Search Clients
* Filter Clients
* Pagination
* View Client Details

### Reports

* Latest Report
* Report History
* Upload Health Report CSV

---

## Project Structure

```txt
controllers/
middlewares/
models/
routes/
utils/

server.ts
app.ts
db.ts
```

---

## Deployment

Backend can be deployed using:

* Render
* Railway
* VPS
