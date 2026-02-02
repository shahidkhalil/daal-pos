# Setup Guide - Daal Distribution Management System

## Quick Start

### 1. Prerequisites
- Node.js v16+ installed
- npm or yarn package manager
- Firebase account (free tier works)

### 2. Firebase Project Setup

#### Step 1: Create Firebase Project
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Add project"
3. Enter project name (e.g., "daal-distribution")
4. Disable Google Analytics (optional)
5. Click "Create project"

#### Step 2: Enable Authentication
1. In Firebase Console, go to **Authentication** > **Sign-in method**
2. Enable **Email/Password** provider
3. Click "Save"

#### Step 3: Create Firestore Database
1. Go to **Firestore Database**
2. Click "Create database"
3. Select "Start in test mode" (we'll add rules later)
4. Choose a location (closest to your users)
5. Click "Enable"

#### Step 4: Get Firebase Config
1. Go to **Project Settings** (gear icon)
2. Scroll to "Your apps" section
3. Click the web icon (`</>`) to add a web app
4. Register app with a nickname (e.g., "daal-web")
5. Copy the Firebase configuration object

#### Step 5: Get Service Account Key
1. In **Project Settings**, go to **Service Accounts** tab
2. Click "Generate new private key"
3. Save the JSON file securely (you'll need the values)

### 3. Backend Setup

```bash
cd backend
npm install
```

Create `.env` file:
```env
PORT=5000
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@your-project.iam.gserviceaccount.com
JWT_SECRET=your-super-secret-jwt-key-min-32-characters-long
NODE_ENV=development
```

**Important**: 
- Copy `FIREBASE_PROJECT_ID` from Firebase Console
- Copy `FIREBASE_CLIENT_EMAIL` from the service account JSON
- Copy `FIREBASE_PRIVATE_KEY` from the service account JSON (keep the `\n` characters)
- Generate a secure `JWT_SECRET` (use a random string generator)

Start backend:
```bash
npm run dev
```

### 4. Frontend Setup

```bash
cd frontend
npm install
```

Create `.env` file:
```env
VITE_API_URL=http://localhost:5000/api
VITE_FIREBASE_API_KEY=your-api-key
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
VITE_FIREBASE_APP_ID=your-app-id
```

**Important**: Copy all values from the Firebase config object you got earlier.

Start frontend:
```bash
npm run dev
```

### 5. Firestore Security Rules

Go to **Firestore Database** > **Rules** and paste:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Helper function to check authentication
    function isAuthenticated() {
      return request.auth != null;
    }
    
    // Users collection
    match /users/{userId} {
      allow read: if isAuthenticated();
      allow write: if isAuthenticated() && request.auth.uid == userId;
    }
    
    // Customers collection
    match /customers/{customerId} {
      allow read, write: if isAuthenticated();
    }
    
    // Products collection
    match /products/{productId} {
      allow read, write: if isAuthenticated();
    }
    
    // Invoices collection
    match /invoices/{invoiceId} {
      allow read, write: if isAuthenticated();
    }
    
    // Payments collection
    match /payments/{paymentId} {
      allow read, write: if isAuthenticated();
    }
    
    // Settings collection
    match /settings/{settingId} {
      allow read: if isAuthenticated();
      allow write: if isAuthenticated();
    }
  }
}
```

Click "Publish" to save rules.

### 6. Create First Admin User

#### Option 1: Using Firebase Console
1. Go to **Authentication** > **Users**
2. Click "Add user"
3. Enter email and password
4. Click "Add user"
5. Note the User UID

6. Go to **Firestore Database**
7. Create a new document in `users` collection
8. Set document ID to the User UID
9. Add fields:
   ```json
   {
     "uid": "the-user-uid",
     "email": "admin@example.com",
     "name": "Admin User",
     "role": "admin"
   }
   ```

#### Option 2: Using Seed Script (after creating Firebase user)
1. Create user in Firebase Authentication (as above)
2. Note the User UID
3. Manually add user document in Firestore with role "admin"

### 7. Seed Initial Data (Optional)

```bash
cd backend
npm run seed
```

This will create:
- 5 sample daal products
- 3 sample customers
- Default company settings

### 8. Access the Application

1. Open browser: `http://localhost:3000`
2. Login with your admin credentials
3. Start using the system!

## Troubleshooting

### Backend won't start
- Check `.env` file exists and has all required variables
- Verify Firebase credentials are correct
- Check if port 5000 is available

### Frontend won't connect to backend
- Verify backend is running on port 5000
- Check `VITE_API_URL` in frontend `.env`
- Check browser console for CORS errors

### Authentication fails
- Verify Firebase Auth is enabled
- Check Firestore rules are published
- Verify user exists in both Auth and Firestore

### Firestore permission errors
- Check security rules are published
- Verify user is authenticated
- Check user role in Firestore

## Next Steps

1. Customize company settings in the Settings page
2. Add your products
3. Add your customers
4. Create your first invoice
5. Start managing your daal distribution business!

## Production Deployment

### Backend
- Deploy to Heroku, Railway, or AWS
- Set environment variables in hosting platform
- Use production Firebase credentials

### Frontend
- Build: `npm run build`
- Deploy `dist` folder to Vercel, Netlify, or AWS S3
- Update environment variables for production

### Security Checklist
- [ ] Use strong JWT_SECRET
- [ ] Enable HTTPS
- [ ] Review Firestore security rules
- [ ] Set up proper CORS
- [ ] Enable rate limiting
- [ ] Regular backups
