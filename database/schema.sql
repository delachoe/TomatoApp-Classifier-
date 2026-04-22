-- PostgreSQL Database Schema for Tomato Disease Detection App

-- Drop existing tables for clean setup
DROP TABLE IF EXISTS uploads CASCADE;
DROP TABLE IF EXISTS treatments CASCADE;
DROP TABLE IF EXISTS subscriptions CASCADE;
DROP TABLE IF EXISTS profiles CASCADE;
DROP TABLE IF EXISTS payments CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- Tables
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) DEFAULT 'user', -- 'user', 'admin'
    package VARCHAR(20) DEFAULT 'free', -- 'free', 'silver', 'gold'
    payment_status VARCHAR(20) DEFAULT 'pending', -- 'pending', 'completed', 'failed' (relevant for silver/gold)
    expiry_date TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE payments (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    amount DECIMAL(10,2) NOT NULL,
    currency VARCHAR(10) DEFAULT 'USD',
    msisdn VARCHAR(20),
    transaction_id VARCHAR(100),
    status VARCHAR(20) DEFAULT 'pending', -- 'pending', 'completed', 'failed'
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE profiles (
    user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    full_name VARCHAR(100),
    avatar_url TEXT,
    phone VARCHAR(20)
);

CREATE TABLE subscriptions (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    package_type VARCHAR(20) NOT NULL, -- 'free', 'silver', 'gold'
    start_date DATE DEFAULT CURRENT_DATE,
    expiry_date DATE NOT NULL,
    status VARCHAR(20) DEFAULT 'active' -- 'active', 'expired', 'cancelled'
);

CREATE TABLE treatments (
    id SERIAL PRIMARY KEY,
    disease_name VARCHAR(50) UNIQUE NOT NULL,
    description TEXT,
    recommendations TEXT,
    chemicals JSONB -- Array of chemical names
);

CREATE TABLE uploads (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    image_path TEXT NOT NULL,
    classification_result VARCHAR(50),
    confidence_score DECIMAL(5,2),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_user_role ON users(role);
CREATE INDEX idx_uploads_user ON uploads(user_id);

-- Initial Data
-- (Moved to seed.sql to avoid duplication)
