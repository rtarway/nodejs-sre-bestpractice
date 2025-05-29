-- database/init.sql - Simple database schema
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Orders table
CREATE TABLE IF NOT EXISTS orders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    customer_id VARCHAR(255) NOT NULL,
    total_amount DECIMAL(10,2) NOT NULL,
    status VARCHAR(50) DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Sample data for testing
INSERT INTO orders (customer_id, total_amount, status) VALUES
('customer-1', 99.99, 'completed'),
('customer-2', 149.50, 'pending'),
('customer-3', 75.25, 'shipped');