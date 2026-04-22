# Database Setup Guide

Follow these steps to set up your PostgreSQL database for TomatoCare.

## 1. Install PostgreSQL
If you haven't already, download and install PostgreSQL from [postgresql.org](https://www.postgresql.org/download/).

## 2. Create the Database
Open your terminal (PowerShell or Command Prompt) and run:
```bash
psql -U postgres -c "CREATE DATABASE tomatocare;"
```
*(You will be prompted for your PostgreSQL password)*

## 3. Initialize the Schema
Run this command to create all the tables:
```bash
psql -U postgres -d tomatocare -f database/schema.sql
```

## 4. Configure Backend
Open the file `server/.env` (which I created for you) and update the `DB_PASSWORD` with your actual PostgreSQL password.

```env
DB_PASSWORD=your_actual_password_here
```

## 5. Restart Backend
Once configured, run:
```bash
cd server
npm install
node index.js
```
