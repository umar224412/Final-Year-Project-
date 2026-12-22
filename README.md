# IntelligentMart.AI

An e-commerce web application with AI-powered customer feedback analysis. Customer reviews are automatically classified as **Positive**, **Neutral**, or **Negative** using natural language processing (TextBlob), and the results are visualized on the admin dashboard.

## Features

- Product catalog with categories (Laptops, Smartphones, Audio)
- User registration and login (JWT authentication, bcrypt password hashing)
- Shopping cart and order placement (Cash on Delivery)
- Customer reviews with star ratings and average rating per product
- **AI sentiment analysis** on every review via a Python NLP module
- Admin dashboard: manage products, users, orders, and view a sentiment summary of all feedback
- Reward points for submitting reviews

## Tech Stack

| Layer      | Technology                          |
|------------|-------------------------------------|
| Frontend   | HTML, Tailwind CSS, Vanilla JavaScript |
| Backend    | Node.js, Express                    |
| Database   | MySQL                               |
| AI / NLP   | Python, TextBlob                    |
| Auth       | JWT (jsonwebtoken), bcryptjs        |

## Project Structure

```
Final Year Project/
├── ecommerce-backend/
│   ├── index.js              # Express server & admin/order routes
│   ├── schema.sql            # Database schema + seed data
│   ├── sentiment.py          # Python sentiment analysis module
│   ├── config/db.js          # MySQL connection pool
│   ├── controllers/          # Business logic
│   ├── models/               # Database queries
│   ├── routes/               # API route definitions
│   ├── middleware/           # adminAuth (JWT role verification)
│   ├── admin-private/        # Admin dashboard pages
│   └── ml_env/               # Python virtual environment (TextBlob)
└── ecommerce-frontend/       # Customer-facing pages
```

## Setup Instructions

**Prerequisites:** Node.js (v18+), MySQL Server, Python 3

1. **Create the database** (from the `ecommerce-backend` folder):
   ```
   mysql -u root -p < schema.sql
   ```

2. **Configure environment variables** — copy `.env.example` to `.env` and set your MySQL credentials, admin username/password, and a JWT secret.

3. **Install Node dependencies:**
   ```
   npm install
   ```

4. **Set up the Python module** (one-time, inside the `ml_env` virtual environment):
   ```
   ml_env\Scripts\python -m textblob.download_corpora
   ```

5. **Start the server:**
   ```
   npm start
   ```

6. Open **** in your browser. The admin panel is at **http://localhost:5000/admin-login.html**.

## API Overview

| Method | Endpoint                    | Description                        |
|--------|-----------------------------|------------------------------------|
| POST   | /api/users/register         | Create a customer account          |
| POST   | /api/users/login            | Customer login (returns JWT)       |
| GET    | /api/products               | List all products                  |
| GET    | /api/products/name/:name    | Get a product by name              |
| POST   | /api/feedback               | Submit a review (sentiment auto-classified) |
| GET    | /api/feedback/:productId    | Get reviews for a product          |
| POST   | /api/orders/place           | Place an order                     |
| POST   | /api/admin/login            | Admin login                        |
| GET    | /api/admin/feedback         | All feedback with sentiment (admin) |

## Limitations & Future Work

- Reward points and discounts are currently stored client-side (localStorage); moving them server-side would prevent tampering.
- The feedback endpoint accepts the user ID from the request body; verifying the user's JWT on submission would strengthen security.
- Admin credentials are stored in `.env`; a production deployment would use hashed credentials in the database and stronger secrets.
- Sentiment analysis could be upgraded from TextBlob to a transformer-based model for higher accuracy, including support for Roman Urdu reviews.
