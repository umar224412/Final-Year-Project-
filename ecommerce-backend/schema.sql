-- ═══════════════════════════════════════════════════════════════
-- IntelligentMart.AI — Database Schema
-- Run: mysql -u root -p < schema.sql
-- ═══════════════════════════════════════════════════════════════

CREATE DATABASE IF NOT EXISTS ecommerce_feedback_db;
USE ecommerce_feedback_db;

-- ─── Users ───────────────────────────────────────────────────────
-- Password is nullable because the admin panel adds users without a password
CREATE TABLE IF NOT EXISTS users (
    UserID   INT AUTO_INCREMENT PRIMARY KEY,
    Name     VARCHAR(100) NOT NULL,
    Email    VARCHAR(150) NOT NULL UNIQUE,
    Password VARCHAR(255) NULL,
    Contact  VARCHAR(30)  NULL,
    CreatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ─── Products ────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS products (
    ProductID   INT AUTO_INCREMENT PRIMARY KEY,
    ProductName VARCHAR(150) NOT NULL,
    ImageURL    VARCHAR(500) NOT NULL,
    Price       DECIMAL(12,2) NOT NULL,
    Description TEXT NOT NULL
);

-- ─── Orders ──────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS orders (
    OrderID      INT AUTO_INCREMENT PRIMARY KEY,
    UserID       INT NULL,
    ProductName  VARCHAR(150) NOT NULL,
    Quantity     INT NOT NULL,
    TotalPrice   DECIMAL(12,2) NOT NULL,
    CustomerName VARCHAR(100) NOT NULL,
    Phone        VARCHAR(30)  NOT NULL,
    City         VARCHAR(80)  NOT NULL,
    Address      VARCHAR(300) NOT NULL,
    Payment      VARCHAR(20)  DEFAULT 'cod',
    OrderDate    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (UserID) REFERENCES users(UserID) ON DELETE SET NULL
);

-- ─── Feedback ────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS feedback (
    FeedbackID INT AUTO_INCREMENT PRIMARY KEY,
    UserID     INT NOT NULL,
    ProductID  INT NOT NULL,
    Rating     INT NOT NULL CHECK (Rating BETWEEN 1 AND 5),
    ReviewText TEXT NOT NULL,
    Sentiment  VARCHAR(20) DEFAULT 'Neutral',
    CreatedAt  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (UserID)    REFERENCES users(UserID)       ON DELETE CASCADE,
    FOREIGN KEY (ProductID) REFERENCES products(ProductID) ON DELETE CASCADE
);

-- ═══════════════════════════════════════════════════════════════
-- Seed Products
-- WARNING: This order exactly matches the frontend PRODUCTS object in
-- product-detail.html. The frontend fallback derives ProductID as
-- indexOf(name) + 1, so do NOT reorder these rows or delete products
-- in between, otherwise reviews may attach to the wrong product.
-- ═══════════════════════════════════════════════════════════════
INSERT INTO products (ProductName, ImageURL, Price, Description) VALUES
('Neural Book Pro',        'https://images.unsplash.com/photo-1603302576837-37561b2e2302?auto=format&fit=crop&w=500&q=80', 249999, 'M4 Ultra Chip, 32GB RAM, 1TB SSD.'),
('CyberBlade 16',          'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=500&q=80', 385000, 'Intel Core Ultra 9, RTX 5080, 240Hz OLED.'),
('Matrix Air Slim',        'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&w=500&q=80', 195000, 'AMD Ryzen AI 9, Silent Fan, 24Hr Battery.'),
('Quantum Workstation v5', 'https://images.unsplash.com/photo-1547082299-de196ea013d6?auto=format&fit=crop&w=500&q=80',   520000, 'Dual Xeon Processors, 128GB ECC RAM.'),
('HyperPhone X1',          'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=500&q=80', 189000, 'Snapdragon 8 Elite, 6.7" 120Hz OLED, 200MP.'),
('Nova Fold Z',            'https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&w=500&q=80', 340000, 'Foldable AMOLED, 12GB RAM, 5000mAh.'),
('CyberSound Audio Pods',  'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=500&q=80',  24500, 'Spatial Audio, ANC, 60Hr Battery.'),
('Sonic Boom Over-Ear',    'https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=500&q=80',    58000, 'Hybrid ANC, 40mm Beryllium Transducers.'),
('Pulse Buds Zero',        'https://images.unsplash.com/photo-1524678606370-a47ad25cb82a?auto=format&fit=crop&w=500&q=80',  14000, 'Ultra-Light, IPX7, Biomimetic Sound.'),
('Helix Soundbar Matrix',  'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=500&q=80',  89000, '7.1.2 Surround, Deep Bass Sub-System.'),
('Acoustic Core Studio',   'https://images.unsplash.com/photo-1762342210626-b2ffdefad170?auto=format&fit=crop&w=500&q=80',   120000, 'Pro Monitor, XLR/Wireless Switch.');
