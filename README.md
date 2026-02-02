# Daal Distribution Management System

A production-ready, scalable web-based management system for wholesale and retail daal distributors.

## Tech Stack

- **Frontend**: React + Tailwind CSS + Vite
- **Backend**: Node.js (Express)
- **Database**: Firebase (Firestore)
- **Authentication**: Firebase Auth + JWT
- **Architecture**: REST API with clean modular structure

## Features

### 1. Authentication & User Roles
- Firebase Authentication (email/password)
- Roles: Admin, Sales, Accounts
- Role-based access control
- Secure session handling with JWT

### 2. Dashboard
- Today's sales
- Monthly sales
- Total outstanding amount
- Low stock alerts
- Top-selling daal items
- Recent invoices and payments

### 3. Customer Management
- Add/Edit/Delete customers
- Customer fields: name, phone, address, credit_limit, opening_balance, status
- Search and filter customers
- Customer balance tracking

### 4. Product & Inventory Management
- Add daal products (Moong, Masoor, Chana, etc.)
- Units: KG, Bag, Sack
- Purchase price & sale price
- Stock auto-update on sales and purchases
- Low stock warning system

### 5. Sales Order & Invoicing
- Create sales orders
- Convert order to invoice
- Auto invoice numbering
- Support discounts and tax
- Invoice statuses: Paid, Partially Paid, Unpaid
- Printable A4 invoice
- Download invoice as PDF

### 6. Payments & Ledger System
- Record payments against invoices
- Support partial and advance payments
- Auto customer ledger update
- Maintain running balance per customer
- Generate customer ledger statement (PDF)

### 7. Accounting Features
- Customer opening balances
- Credit limit enforcement before invoice creation
- Aging report (0-30, 31-60, 60+ days)
- Payment receipt generation

### 8. Reports & Exports
- Daily / Monthly / Yearly sales reports
- Outstanding dues report
- Customer ledger report
- Product-wise sales report
- Export reports to PDF and Excel

### 9. System Settings
- Company profile (name, logo, address)
- Invoice footer notes
- Currency & tax settings

## Setup Instructions

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn
- Firebase project

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file (copy from `.env.example`):
```bash
cp .env.example .env
```

4. Configure Firebase:
   - Go to Firebase Console
   - Create a new project or use existing
   - Go to Project Settings > Service Accounts
   - Generate a new private key
   - Copy the values to `.env`:
     - `FIREBASE_PROJECT_ID`
     - `FIREBASE_PRIVATE_KEY` (paste the entire key, including `\n`)
     - `FIREBASE_CLIENT_EMAIL`
   - Set a secure `JWT_SECRET`

5. Start the backend server:
```bash
npm start
# or for development
npm run dev
```

The backend will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file (copy from `.env.example`):
```bash
cp .env.example .env
```

4. Configure Firebase:
   - Go to Firebase Console > Project Settings > General
   - Under "Your apps", add a web app if not already added
   - Copy the Firebase config values to `.env`:
     - `VITE_FIREBASE_API_KEY`
     - `VITE_FIREBASE_AUTH_DOMAIN`
     - `VITE_FIREBASE_PROJECT_ID`
     - `VITE_FIREBASE_STORAGE_BUCKET`
     - `VITE_FIREBASE_MESSAGING_SENDER_ID`
     - `VITE_FIREBASE_APP_ID`

5. Start the development server:
```bash
npm run dev
```

The frontend will run on `http://localhost:3000`

### Firebase Firestore Rules

Set up Firestore security rules in Firebase Console:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users collection
    match /users/{userId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Customers collection
    match /customers/{customerId} {
      allow read, write: if request.auth != null;
    }
    
    // Products collection
    match /products/{productId} {
      allow read, write: if request.auth != null;
    }
    
    // Invoices collection
    match /invoices/{invoiceId} {
      allow read, write: if request.auth != null;
    }
    
    // Payments collection
    match /payments/{paymentId} {
      allow read, write: if request.auth != null;
    }
    
    // Settings collection
    match /settings/{settingId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null;
    }
  }
}
```

### Firebase Authentication Setup

1. Go to Firebase Console > Authentication
2. Enable "Email/Password" sign-in method
3. Create test users or use the admin panel to create users

### Initial Data Setup

After setting up Firebase, you can create initial users through Firebase Admin SDK or Firebase Console:

1. **Create Admin User** (via Firebase Console or Admin SDK):
   - Email: admin@example.com
   - Password: (set a secure password)
   - Then create a user document in Firestore `users` collection:
     ```json
     {
       "uid": "firebase-user-uid",
       "email": "admin@example.com",
       "name": "Admin User",
       "role": "admin"
     }
     ```

2. **Seed Products** (optional):
   - Create products through the UI or directly in Firestore
   - Example product structure:
     ```json
     {
       "name": "Moong Daal",
       "unit": "KG",
       "purchase_price": 150,
       "sale_price": 180,
       "stock_qty": 1000,
       "low_stock_threshold": 100
     }
     ```

## Project Structure

```
daal/
├── backend/
│   ├── controllers/     # Request handlers
│   ├── routes/          # API routes
│   ├── services/        # Business logic
│   ├── middlewares/     # Auth & validation
│   ├── firebase.js      # Firebase admin config
│   └── app.js           # Express app
│
├── frontend/
│   ├── src/
│   │   ├── pages/       # Page components
│   │   ├── components/  # Reusable components
│   │   ├── services/    # API & Firebase services
│   │   ├── hooks/       # Custom React hooks
│   │   ├── utils/       # Utility functions
│   │   └── App.jsx      # Main app component
│   └── public/          # Static assets
│
└── README.md
```

## API Endpoints

### Authentication
- `POST /api/auth/login` - Login with Firebase ID token
- `GET /api/auth/profile` - Get current user profile

### Customers
- `GET /api/customers` - Get all customers
- `GET /api/customers/:id` - Get customer by ID
- `POST /api/customers` - Create customer
- `PUT /api/customers/:id` - Update customer
- `DELETE /api/customers/:id` - Delete customer (Admin only)

### Products
- `GET /api/products` - Get all products
- `GET /api/products/low-stock` - Get low stock products
- `GET /api/products/:id` - Get product by ID
- `POST /api/products` - Create product
- `PUT /api/products/:id` - Update product
- `DELETE /api/products/:id` - Delete product (Admin only)

### Invoices
- `GET /api/invoices` - Get all invoices
- `GET /api/invoices/:id` - Get invoice by ID
- `GET /api/invoices/outstanding` - Get outstanding invoices
- `GET /api/invoices/aging` - Get aging report
- `GET /api/invoices/sales-report` - Get sales report
- `GET /api/invoices/customer/:customerId` - Get customer invoices
- `POST /api/invoices` - Create invoice
- `POST /api/invoices/payment` - Record payment

### Dashboard
- `GET /api/dashboard` - Get dashboard statistics

### Settings
- `GET /api/settings` - Get settings
- `PUT /api/settings` - Update settings (Admin only)

## Deployment

### Backend Deployment
- Deploy to platforms like Heroku, Railway, or AWS
- Set environment variables in your hosting platform
- Ensure Firebase Admin SDK credentials are properly configured

### Frontend Deployment
- Build the frontend: `npm run build`
- Deploy the `dist` folder to platforms like Vercel, Netlify, or AWS S3
- Configure environment variables in your hosting platform

## Security Notes

1. Never commit `.env` files
2. Keep JWT_SECRET secure and complex
3. Regularly update dependencies
4. Use Firebase security rules to protect data
5. Implement rate limiting in production
6. Use HTTPS in production

## License

ISC

## Support

For issues or questions, please create an issue in the repository.
# daal-pos
