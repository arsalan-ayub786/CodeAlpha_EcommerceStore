# ShopEasy - Simple E-commerce Store

A full stack e-commerce website built for the **CodeAlpha Full Stack Development Internship (Task 1)**.

## Features

- Product listing with category filter and search
- Product details page with quantity selector
- Shopping cart (add, remove, change quantity)
- User registration and login (JWT authentication, hashed passwords)
- Order processing with stock check and automatic stock update
- My Orders page with order history

## Tech Stack

- **Frontend:** HTML, CSS, JavaScript
- **Backend:** Node.js, Express.js
- **Database:** SQLite (better-sqlite3)
- **Security:** bcryptjs (password hashing), JSON Web Tokens

## Run Locally

1. Clone the repository and open the folder:

   ```
   git clone https://github.com/YOUR_USERNAME/CodeAlpha_EcommerceStore.git
   cd CodeAlpha_EcommerceStore
   ```

2. Install dependencies:

   ```
   npm install
   ```

3. Create a `.env` file (copy `.env.example`) and set your values:

   ```
   PORT=3000
   JWT_SECRET=your_secret_key_here
   ```

4. Start the server:

   ```
   npm start
   ```

5. Open `http://localhost:3000` in your browser.

The database (`shop.db`) and 8 sample products are created automatically on the first run.

## API Endpoints

| Method | Endpoint | Description | Login |
|---|---|---|---|
| GET | `/api/products` | List products (`?category=` and `?search=`) | No |
| GET | `/api/products/:id` | Single product | No |
| POST | `/api/auth/register` | Create account | No |
| POST | `/api/auth/login` | Login and get token | No |
| GET | `/api/auth/me` | Current user | Yes |
| POST | `/api/orders` | Place an order | Yes |
| GET | `/api/orders` | My orders | Yes |

## Project Structure

```
CodeAlpha_EcommerceStore/
├── middleware/auth.js
├── routes/ (products.js, auth.js, orders.js)
├── public/ (HTML pages, css, js, images)
├── db.js
├── server.js
└── package.json
```

## Author

**Muhammad Arsalan Ayub**