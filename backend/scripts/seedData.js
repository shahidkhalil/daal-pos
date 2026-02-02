import admin from 'firebase-admin';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

dotenv.config({ path: join(__dirname, '../.env') });

const serviceAccount = {
  projectId: process.env.FIREBASE_PROJECT_ID,
  privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
  clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
};

if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
  });
}

const db = admin.firestore();

const seedData = async () => {
  try {
    console.log('Starting seed data...');

    // Seed Products
    const products = [
      {
        name: 'Moong Daal',
        unit: 'KG',
        purchase_price: 150,
        sale_price: 180,
        stock_qty: 1000,
        low_stock_threshold: 100,
      },
      {
        name: 'Masoor Daal',
        unit: 'KG',
        purchase_price: 140,
        sale_price: 170,
        stock_qty: 800,
        low_stock_threshold: 100,
      },
      {
        name: 'Chana Daal',
        unit: 'KG',
        purchase_price: 160,
        sale_price: 190,
        stock_qty: 1200,
        low_stock_threshold: 100,
      },
      {
        name: 'Toor Daal',
        unit: 'KG',
        purchase_price: 155,
        sale_price: 185,
        stock_qty: 900,
        low_stock_threshold: 100,
      },
      {
        name: 'Urad Daal',
        unit: 'KG',
        purchase_price: 170,
        sale_price: 200,
        stock_qty: 600,
        low_stock_threshold: 100,
      },
    ];

    console.log('Seeding products...');
    for (const product of products) {
      await db.collection('products').add({
        ...product,
        created_at: new Date(),
        updated_at: new Date(),
      });
    }
    console.log('Products seeded successfully');

    // Seed Customers
    const customers = [
      {
        name: 'ABC Wholesale',
        phone: '+92-300-1234567',
        address: '123 Main Street, Karachi',
        credit_limit: 50000,
        opening_balance: 10000,
        balance: 10000,
        status: 'active',
      },
      {
        name: 'XYZ Retail Store',
        phone: '+92-300-2345678',
        address: '456 Market Road, Lahore',
        credit_limit: 30000,
        opening_balance: 5000,
        balance: 5000,
        status: 'active',
      },
      {
        name: 'City Distributors',
        phone: '+92-300-3456789',
        address: '789 Business Avenue, Islamabad',
        credit_limit: 75000,
        opening_balance: 0,
        balance: 0,
        status: 'active',
      },
    ];

    console.log('Seeding customers...');
    for (const customer of customers) {
      await db.collection('customers').add({
        ...customer,
        created_at: new Date(),
        updated_at: new Date(),
      });
    }
    console.log('Customers seeded successfully');

    // Seed Settings
    console.log('Seeding settings...');
    await db.collection('settings').doc('company_settings').set({
      company_name: 'Daal Distribution Company',
      company_address: '123 Business Street, Karachi, Pakistan',
      company_phone: '+92-21-12345678',
      company_email: 'info@daaldistribution.com',
      invoice_footer: 'Thank you for your business!',
      currency: 'PKR',
      tax_rate: 0,
      created_at: new Date(),
      updated_at: new Date(),
    });
    console.log('Settings seeded successfully');

    console.log('Seed data completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
};

seedData();
