CREATE DATABASE IF NOT EXISTS expense_tracker;
USE expense_tracker;

CREATE TABLE IF NOT EXISTS expenses (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    category VARCHAR(100) NOT NULL,
    date DATE NOT NULL
);

CREATE TABLE IF NOT EXISTS settings (
    id INT PRIMARY KEY,
    budget_limit DECIMAL(10, 2) NOT NULL DEFAULT 50000.00
);
INSERT IGNORE INTO settings (id, budget_limit) VALUES (1, 50000.00);
