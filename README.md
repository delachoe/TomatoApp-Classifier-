# TomatoCare - AI Tomato Disease Detection App

A modern, responsive web application designed to help farmers monitor tomato plants and detect early blight using AI.

## 🚀 Features

- **Pricing Packages**: Free, Silver, and Gold tiers with varying features.
- **AI Diagnostics**: Upload leaf images for instant classification.
- **Treatment Plans**: Gold users receive specific recommendations and chemical lists.
- **Dual Dashboards**: 
  - **User**: Personal analytics, scan history, and profile management.
  - **Admin**: System-wide statistics, user management, and infrastructure monitoring.
- **Responsive Design**: High-end UI built with Tailwind CSS and Framer Motion.

## 🛠️ Tech Stack

- **Frontend**: React 18, Vite, Tailwind CSS, Recharts, Lucide Icons.
- **Mock Backend**: Simulated API layer with `src/services/api.js`.
- **Database**: PostgreSQL Schema (found in `/database`).

## 📋 Prerequisites

- **Node.js** (v18 or higher)
- **npm** or **yarn**

## 🏃 How to Run

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Start Development Server**:
   ```bash
   npm run dev
   ```

3. **Access the App**:
   Open your browser and navigate to `http://localhost:5173`.

## 🧪 Test Accounts

Use any password to log in.

| Account Type | Email | Features |
|--------------|-------|----------|
| **Admin** | `admin@tomato.com` | Full stats and user management |
| **Gold** | `gold@tomato.com` | Full diagnostics + treatments |
| **Silver** | `silver@tomato.com` | Basic diagnostics (Health only) |
| **Free** | `free@tomato.com` | 21-day trial with basic features |

## 🗄️ Database

The database structure is located in the `database/` folder:
- `schema.sql`: Full table definitions and relationships.
- `seed.sql`: Sample data for testing.
