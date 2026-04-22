-- Dummy Data for Tomato Disease Detection App

-- Insert Treatments
INSERT INTO treatments (disease_name, description, recommendations, chemicals) VALUES
('Healthy', 'Your plant looks healthy and vigorous.', 'Maintain regular watering and fertilization. Monitor for pests regularly.', '[]'),
('Early Blight', 'A common fungal disease caused by Alternaria solani.', 'Remove infected lower leaves. Avoid overhead watering. Apply mulch around the base.', '["Chlorothalonil", "Copper Fungicide", "Mancozeb"]'),
('Late Blight', 'A serious disease caused by Phytophthora infestans.', 'Destroy infected plants immediately. Improve air circulation. Use resistant varieties.', '["Chlorothalonil", "Fosetyl-Al"]');

-- Insert Test Users
-- Passwords would be hashed in a real app
INSERT INTO users (name, email, password_hash, role, package, payment_status) VALUES
('System Admin', 'admin@tomato.com', 'hashed_pass_1', 'admin', 'free', 'completed'),
('Gold Farmer', 'gold@tomato.com', 'hashed_pass_2', 'user', 'gold', 'completed'),
('Silver Farmer', 'silver@tomato.com', 'hashed_pass_3', 'user', 'silver', 'completed'),
('Free Trial User', 'free@tomato.com', 'hashed_pass_4', 'user', 'free', 'completed');

-- Profiles
INSERT INTO profiles (user_id, full_name) VALUES
(1, 'System Administrator'),
(2, 'Gold Farmer'),
(3, 'Silver Farmer'),
(4, 'Free Trial User');

-- Subscriptions
INSERT INTO subscriptions (user_id, package_type, expiry_date) VALUES
(2, 'gold', '2026-12-31'),
(3, 'silver', '2026-06-30'),
(4, 'free', '2026-04-15');

-- Some Sample Uploads
INSERT INTO uploads (user_id, image_path, classification_result, confidence_score) VALUES
(2, '/uploads/sample1.jpg', 'Early Blight', 0.92),
(2, '/uploads/sample2.jpg', 'Healthy', 0.98),
(3, '/uploads/sample3.jpg', 'Early Blight', 0.88);
