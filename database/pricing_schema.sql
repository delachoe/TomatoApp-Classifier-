-- Dynamic Pricing Schema for TomatoCare
CREATE TABLE IF NOT EXISTS pricing_plans (
    id SERIAL PRIMARY KEY,
    package_name VARCHAR(20) UNIQUE NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    features JSONB NOT NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Seed initial pricing data
INSERT INTO pricing_plans (package_name, price, features) VALUES
('free', 0.00, '["5 scans/month", "Basic results"]'),
('silver', 4.50, '["50 scans/month", "Detailed results", "Email support"]'),
('gold', 6.00, '["Unlimited scans", "Treatment plans", "Chemical recommendations", "Priority support"]')
ON CONFLICT (package_name) DO UPDATE SET
    price = EXCLUDED.price,
    features = EXCLUDED.features,
    updated_at = CURRENT_TIMESTAMP;
