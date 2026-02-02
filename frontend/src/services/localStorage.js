// LocalStorage service for data persistence

const STORAGE_KEYS = {
  USERS: 'daal_users',
  CUSTOMERS: 'daal_customers',
  PRODUCTS: 'daal_products',
  ORDERS: 'daal_orders',
  INVOICES: 'daal_invoices',
  PAYMENTS: 'daal_payments',
  SETTINGS: 'daal_settings',
  CURRENT_USER: 'daal_current_user',
  TOKEN: 'daal_token',
};

// Initialize with seed data if empty
export const initializeData = () => {
  // Initialize users
  if (!localStorage.getItem(STORAGE_KEYS.USERS)) {
    const defaultUsers = [
      {
        id: '1',
        email: 'admin@example.com',
        password: 'admin123', // In real app, this would be hashed
        name: 'Admin User',
        role: 'admin',
      },
      {
        id: '2',
        email: 'sales1@example.com',
        password: 'sales123',
        name: 'Sales Person 1',
        role: 'sales',
      },
      {
        id: '3',
        email: 'sales2@example.com',
        password: 'sales123',
        name: 'Sales Person 2',
        role: 'sales',
      },
      {
        id: '4',
        email: 'sales3@example.com',
        password: 'sales123',
        name: 'Sales Person 3',
        role: 'sales',
      },
    ];
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(defaultUsers));
  }

  // Initialize products
  if (!localStorage.getItem(STORAGE_KEYS.PRODUCTS)) {
    const now = new Date();
    const defaultProducts = [
      {
        id: '1',
        name: 'Moong Daal',
        name_urdu: 'مونگ دال',
        unit: 'KG',
        purchase_price: 150,
        sale_price: 180,
        stock_qty: 1000,
        low_stock_threshold: 100,
        created_at: new Date(now - 30 * 24 * 60 * 60 * 1000).toISOString(),
        updated_at: new Date(now - 30 * 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: '2',
        name: 'Masoor Daal',
        name_urdu: 'مسور دال',
        unit: 'KG',
        purchase_price: 140,
        sale_price: 170,
        stock_qty: 800,
        low_stock_threshold: 100,
        created_at: new Date(now - 25 * 24 * 60 * 60 * 1000).toISOString(),
        updated_at: new Date(now - 25 * 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: '3',
        name: 'Chana Daal',
        name_urdu: 'چنا دال',
        unit: 'KG',
        purchase_price: 160,
        sale_price: 190,
        stock_qty: 1200,
        low_stock_threshold: 100,
        created_at: new Date(now - 20 * 24 * 60 * 60 * 1000).toISOString(),
        updated_at: new Date(now - 20 * 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: '4',
        name: 'Toor Daal',
        name_urdu: 'تور دال',
        unit: 'KG',
        purchase_price: 155,
        sale_price: 185,
        stock_qty: 900,
        low_stock_threshold: 100,
        created_at: new Date(now - 15 * 24 * 60 * 60 * 1000).toISOString(),
        updated_at: new Date(now - 15 * 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: '5',
        name: 'Urad Daal',
        name_urdu: 'اُرد دال',
        unit: 'KG',
        purchase_price: 170,
        sale_price: 200,
        stock_qty: 600,
        low_stock_threshold: 100,
        created_at: new Date(now - 10 * 24 * 60 * 60 * 1000).toISOString(),
        updated_at: new Date(now - 10 * 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: '6',
        name: 'Arhar Daal',
        name_urdu: 'ارہر دال',
        unit: 'KG',
        purchase_price: 165,
        sale_price: 195,
        stock_qty: 750,
        low_stock_threshold: 100,
        created_at: new Date(now - 8 * 24 * 60 * 60 * 1000).toISOString(),
        updated_at: new Date(now - 8 * 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: '7',
        name: 'Moong Daal (Split)',
        name_urdu: 'مونگ دال (پھٹی)',
        unit: 'KG',
        purchase_price: 145,
        sale_price: 175,
        stock_qty: 50,
        low_stock_threshold: 100,
        created_at: new Date(now - 5 * 24 * 60 * 60 * 1000).toISOString(),
        updated_at: new Date(now - 5 * 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: '8',
        name: 'Chana Daal (Split)',
        name_urdu: 'چنا دال (پھٹی)',
        unit: 'KG',
        purchase_price: 158,
        sale_price: 188,
        stock_qty: 85,
        low_stock_threshold: 100,
        created_at: new Date(now - 3 * 24 * 60 * 60 * 1000).toISOString(),
        updated_at: new Date(now - 3 * 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: '9',
        name: 'Masoor Daal (Whole)',
        name_urdu: 'مسور دال (مکمل)',
        unit: 'Bag',
        purchase_price: 3500,
        sale_price: 4200,
        stock_qty: 25,
        low_stock_threshold: 10,
        created_at: new Date(now - 2 * 24 * 60 * 60 * 1000).toISOString(),
        updated_at: new Date(now - 2 * 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: '10',
        name: 'Mixed Daal',
        name_urdu: 'مکس دال',
        unit: 'KG',
        purchase_price: 152,
        sale_price: 182,
        stock_qty: 95,
        low_stock_threshold: 100,
        created_at: new Date(now - 1 * 24 * 60 * 60 * 1000).toISOString(),
        updated_at: new Date(now - 1 * 24 * 60 * 60 * 1000).toISOString(),
      },
    ];
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(defaultProducts));
  }

  // Initialize customers
  if (!localStorage.getItem(STORAGE_KEYS.CUSTOMERS)) {
    const now = new Date();
    const defaultCustomers = [
      {
        id: '1',
        name: 'ABC Wholesale',
        phone: '+92-300-1234567',
        address: '123 Main Street, Karachi, Pakistan',
        region: 'Karachi',
        credit_limit: 50000,
        opening_balance: 10000,
        balance: 10000,
        status: 'active',
        created_at: new Date(now - 60 * 24 * 60 * 60 * 1000).toISOString(),
        updated_at: new Date(now - 60 * 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: '2',
        name: 'XYZ Retail Store',
        phone: '+92-300-2345678',
        address: '456 Market Road, Lahore, Pakistan',
        region: 'Lahore',
        credit_limit: 30000,
        opening_balance: 5000,
        balance: 5000,
        status: 'active',
        assigned_to: '2', // Sales Person 1
        created_at: new Date(now - 50 * 24 * 60 * 60 * 1000).toISOString(),
        updated_at: new Date(now - 50 * 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: '3',
        name: 'City Distributors',
        phone: '+92-300-3456789',
        address: '789 Business Avenue, Islamabad, Pakistan',
        region: 'Islamabad',
        credit_limit: 75000,
        opening_balance: 0,
        balance: 0,
        status: 'active',
        assigned_to: '3', // Sales Person 2
        created_at: new Date(now - 45 * 24 * 60 * 60 * 1000).toISOString(),
        updated_at: new Date(now - 45 * 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: '4',
        name: 'Premium Grocers',
        phone: '+92-300-4567890',
        address: '321 Commercial Plaza, Faisalabad',
        region: 'Faisalabad',
        credit_limit: 40000,
        opening_balance: 0,
        balance: 0,
        status: 'active',
        assigned_to: '3', // Sales Person 2
        created_at: new Date(now - 40 * 24 * 60 * 60 * 1000).toISOString(),
        updated_at: new Date(now - 40 * 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: '5',
        name: 'Quick Mart',
        phone: '+92-300-5678901',
        address: '654 Trade Center, Multan',
        region: 'Multan',
        credit_limit: 25000,
        opening_balance: 3000,
        balance: 3000,
        status: 'active',
        assigned_to: '4', // Sales Person 3
        created_at: new Date(now - 35 * 24 * 60 * 60 * 1000).toISOString(),
        updated_at: new Date(now - 35 * 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: '6',
        name: 'Super Store Chain',
        phone: '+92-300-6789012',
        address: '987 Shopping Mall, Rawalpindi',
        region: 'Rawalpindi',
        credit_limit: 100000,
        opening_balance: 0,
        balance: 0,
        status: 'active',
        assigned_to: '4', // Sales Person 3
        created_at: new Date(now - 30 * 24 * 60 * 60 * 1000).toISOString(),
        updated_at: new Date(now - 30 * 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: '7',
        name: 'Local Market Shop',
        phone: '+92-300-7890123',
        address: '147 Bazaar Street, Peshawar',
        credit_limit: 15000,
        opening_balance: 2000,
        balance: 2000,
        status: 'active',
        created_at: new Date(now - 25 * 24 * 60 * 60 * 1000).toISOString(),
        updated_at: new Date(now - 25 * 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: '8',
        name: 'Deluxe Traders',
        phone: '+92-300-8901234',
        address: '258 Industrial Area, Sialkot',
        credit_limit: 60000,
        opening_balance: 0,
        balance: 0,
        status: 'active',
        created_at: new Date(now - 20 * 24 * 60 * 60 * 1000).toISOString(),
        updated_at: new Date(now - 20 * 24 * 60 * 60 * 1000).toISOString(),
      },
    ];
    localStorage.setItem(STORAGE_KEYS.CUSTOMERS, JSON.stringify(defaultCustomers));
  }

  // Initialize settings
  if (!localStorage.getItem(STORAGE_KEYS.SETTINGS)) {
    const defaultSettings = {
      company_name: 'Daal Distribution Company',
      company_address: '123 Business Street, Karachi, Pakistan',
      company_phone: '+92-21-12345678',
      company_email: 'info@daaldistribution.com',
      invoice_footer: 'Thank you for your business!',
      currency: 'PKR',
      tax_rate: 0,
    };
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(defaultSettings));
  }

  // Initialize invoices with dummy data
  if (!localStorage.getItem(STORAGE_KEYS.INVOICES)) {
    const now = new Date();
    const products = getItems(STORAGE_KEYS.PRODUCTS);
    const customers = getItems(STORAGE_KEYS.CUSTOMERS);
    
    const dummyInvoices = [
      {
        id: '1',
        invoice_number: 'INV-0001',
        customer_id: customers[0]?.id || '1',
        items: [
          {
            product_id: products[0]?.id || '1',
            quantity: 100,
            price: products[0]?.sale_price || 180,
            total: 18000,
          },
          {
            product_id: products[1]?.id || '2',
            quantity: 50,
            price: products[1]?.sale_price || 170,
            total: 8500,
          },
        ],
        subtotal: 26500,
        discount: 5,
        tax: 0,
        total_amount: 25175,
        paid_amount: 20000,
        status: 'partially_paid',
        created_at: new Date(now - 25 * 24 * 60 * 60 * 1000).toISOString(),
        updated_at: new Date(now - 25 * 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: '2',
        invoice_number: 'INV-0002',
        customer_id: customers[1]?.id || '2',
        items: [
          {
            product_id: products[2]?.id || '3',
            quantity: 75,
            price: products[2]?.sale_price || 190,
            total: 14250,
          },
        ],
        subtotal: 14250,
        discount: 0,
        tax: 0,
        total_amount: 14250,
        paid_amount: 14250,
        status: 'paid',
        created_at: new Date(now - 20 * 24 * 60 * 60 * 1000).toISOString(),
        updated_at: new Date(now - 20 * 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: '3',
        invoice_number: 'INV-0003',
        customer_id: customers[2]?.id || '3',
        items: [
          {
            product_id: products[3]?.id || '4',
            quantity: 200,
            price: products[3]?.sale_price || 185,
            total: 37000,
          },
          {
            product_id: products[4]?.id || '5',
            quantity: 150,
            price: products[4]?.sale_price || 200,
            total: 30000,
          },
        ],
        subtotal: 67000,
        discount: 10,
        tax: 0,
        total_amount: 60300,
        paid_amount: 0,
        status: 'unpaid',
        created_at: new Date(now - 15 * 24 * 60 * 60 * 1000).toISOString(),
        updated_at: new Date(now - 15 * 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: '4',
        invoice_number: 'INV-0004',
        customer_id: customers[0]?.id || '1',
        items: [
          {
            product_id: products[0]?.id || '1',
            quantity: 80,
            price: products[0]?.sale_price || 180,
            total: 14400,
          },
        ],
        subtotal: 14400,
        discount: 0,
        tax: 0,
        total_amount: 14400,
        paid_amount: 14400,
        status: 'paid',
        created_at: new Date(now - 12 * 24 * 60 * 60 * 1000).toISOString(),
        updated_at: new Date(now - 12 * 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: '5',
        invoice_number: 'INV-0005',
        customer_id: customers[4]?.id || '5',
        items: [
          {
            product_id: products[1]?.id || '2',
            quantity: 120,
            price: products[1]?.sale_price || 170,
            total: 20400,
          },
          {
            product_id: products[5]?.id || '6',
            quantity: 60,
            price: products[5]?.sale_price || 195,
            total: 11700,
          },
        ],
        subtotal: 32100,
        discount: 3,
        tax: 0,
        total_amount: 31137,
        paid_amount: 15000,
        status: 'partially_paid',
        created_at: new Date(now - 10 * 24 * 60 * 60 * 1000).toISOString(),
        updated_at: new Date(now - 10 * 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: '6',
        invoice_number: 'INV-0006',
        customer_id: customers[3]?.id || '4',
        items: [
          {
            product_id: products[2]?.id || '3',
            quantity: 90,
            price: products[2]?.sale_price || 190,
            total: 17100,
          },
        ],
        subtotal: 17100,
        discount: 0,
        tax: 0,
        total_amount: 17100,
        paid_amount: 17100,
        status: 'paid',
        created_at: new Date(now - 8 * 24 * 60 * 60 * 1000).toISOString(),
        updated_at: new Date(now - 8 * 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: '7',
        invoice_number: 'INV-0007',
        customer_id: customers[1]?.id || '2',
        items: [
          {
            product_id: products[4]?.id || '5',
            quantity: 100,
            price: products[4]?.sale_price || 200,
            total: 20000,
          },
        ],
        subtotal: 20000,
        discount: 0,
        tax: 0,
        total_amount: 20000,
        paid_amount: 0,
        status: 'unpaid',
        created_at: new Date(now - 5 * 24 * 60 * 60 * 1000).toISOString(),
        updated_at: new Date(now - 5 * 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: '8',
        invoice_number: 'INV-0008',
        customer_id: customers[5]?.id || '6',
        items: [
          {
            product_id: products[0]?.id || '1',
            quantity: 150,
            price: products[0]?.sale_price || 180,
            total: 27000,
          },
          {
            product_id: products[3]?.id || '4',
            quantity: 100,
            price: products[3]?.sale_price || 185,
            total: 18500,
          },
        ],
        subtotal: 45500,
        discount: 7,
        tax: 0,
        total_amount: 42315,
        paid_amount: 42315,
        status: 'paid',
        created_at: new Date(now - 3 * 24 * 60 * 60 * 1000).toISOString(),
        updated_at: new Date(now - 3 * 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: '9',
        invoice_number: 'INV-0009',
        customer_id: customers[0]?.id || '1',
        items: [
          {
            product_id: products[1]?.id || '2',
            quantity: 200,
            price: products[1]?.sale_price || 170,
            total: 34000,
          },
        ],
        subtotal: 34000,
        discount: 0,
        tax: 0,
        total_amount: 34000,
        paid_amount: 0,
        status: 'unpaid',
        created_at: new Date(now - 2 * 24 * 60 * 60 * 1000).toISOString(),
        updated_at: new Date(now - 2 * 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: '10',
        invoice_number: 'INV-0010',
        customer_id: customers[2]?.id || '3',
        items: [
          {
            product_id: products[5]?.id || '6',
            quantity: 50,
            price: products[5]?.sale_price || 195,
            total: 9750,
          },
        ],
        subtotal: 9750,
        discount: 0,
        tax: 0,
        total_amount: 9750,
        paid_amount: 9750,
        status: 'paid',
        created_at: new Date(now - 1 * 24 * 60 * 60 * 1000).toISOString(),
        updated_at: new Date(now - 1 * 24 * 60 * 60 * 1000).toISOString(),
      },
    ];

    // Update customer balances and product stock based on invoices
    dummyInvoices.forEach((invoice) => {
      const customer = customers.find((c) => c.id === invoice.customer_id);
      if (customer) {
        const balanceChange = invoice.total_amount - invoice.paid_amount;
        customer.balance = (customer.balance || 0) + balanceChange;
      }
      
      // Update product stock
      invoice.items.forEach((item) => {
        const product = products.find((p) => p.id === item.product_id);
        if (product) {
          product.stock_qty = Math.max(0, (product.stock_qty || 0) - item.quantity);
        }
      });
    });

    // Save updated customers and products
    setItems(STORAGE_KEYS.CUSTOMERS, customers);
    setItems(STORAGE_KEYS.PRODUCTS, products);
    localStorage.setItem(STORAGE_KEYS.INVOICES, JSON.stringify(dummyInvoices));
  }

  // Initialize orders as empty array
  if (!localStorage.getItem(STORAGE_KEYS.ORDERS)) {
    localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify([]));
  }

  // Initialize payments with dummy data
  if (!localStorage.getItem(STORAGE_KEYS.PAYMENTS)) {
    const now = new Date();
    const invoices = getItems(STORAGE_KEYS.INVOICES);
    
    const dummyPayments = invoices
      .filter((inv) => inv.paid_amount > 0)
      .map((inv, index) => ({
        id: String(index + 1),
        invoice_id: inv.id,
        customer_id: inv.customer_id,
        amount: inv.paid_amount,
        payment_date: new Date(
          new Date(inv.created_at).getTime() + (index + 1) * 24 * 60 * 60 * 1000
        ).toISOString(),
        method: index % 3 === 0 ? 'bank' : index % 3 === 1 ? 'cheque' : 'cash',
        created_at: new Date(
          new Date(inv.created_at).getTime() + (index + 1) * 24 * 60 * 60 * 1000
        ).toISOString(),
      }));

    localStorage.setItem(STORAGE_KEYS.PAYMENTS, JSON.stringify(dummyPayments));
  }
};

// Generic CRUD operations
export const getItems = (key) => {
  const data = localStorage.getItem(key);
  return data ? JSON.parse(data) : [];
};

export const setItems = (key, items) => {
  localStorage.setItem(key, JSON.stringify(items));
};

export const addItem = (key, item) => {
  const items = getItems(key);
  const newItem = {
    ...item,
    id: item.id || Date.now().toString(),
    created_at: item.created_at || new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
  items.push(newItem);
  setItems(key, items);
  return newItem;
};

export const updateItem = (key, id, updates) => {
  const items = getItems(key);
  const index = items.findIndex((item) => item.id === id);
  if (index !== -1) {
    items[index] = {
      ...items[index],
      ...updates,
      updated_at: new Date().toISOString(),
    };
    setItems(key, items);
    return items[index];
  }
  return null;
};

export const deleteItem = (key, id) => {
  const items = getItems(key);
  const filtered = items.filter((item) => item.id !== id);
  setItems(key, filtered);
  return true;
};

export const getItem = (key, id) => {
  const items = getItems(key);
  return items.find((item) => item.id === id) || null;
};

// Specific services
export const userService = {
  getAll: () => {
    return getItems(STORAGE_KEYS.USERS).map(user => {
      const { password: _, ...userWithoutPassword } = user;
      return userWithoutPassword;
    });
  },
  login: (email, password) => {
    const users = getItems(STORAGE_KEYS.USERS);
    const user = users.find((u) => u.email === email && u.password === password);
    if (user) {
      const { password: _, ...userWithoutPassword } = user;
      localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(userWithoutPassword));
      localStorage.setItem(STORAGE_KEYS.TOKEN, 'mock-token-' + user.id);
      return { success: true, user: userWithoutPassword };
    }
    return { success: false, error: 'Invalid credentials' };
  },
  logout: () => {
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    localStorage.removeItem(STORAGE_KEYS.TOKEN);
  },
  getCurrentUser: () => {
    const user = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
    return user ? JSON.parse(user) : null;
  },
};

export const customerService = {
  getAll: (userId = null, userRole = null) => {
    const customers = getItems(STORAGE_KEYS.CUSTOMERS);
    // If user is sales person, only return their assigned customers
    if (userRole === 'sales' && userId) {
      return customers.filter((c) => c.assigned_to === userId);
    }
    // Admin can see all customers
    return customers;
  },
  getById: (id, userId = null, userRole = null) => {
    const customer = getItem(STORAGE_KEYS.CUSTOMERS, id);
    // If user is sales person, check if customer is assigned to them
    if (userRole === 'sales' && userId && customer) {
      if (customer.assigned_to !== userId) {
        return null; // Sales person cannot access other's customers
      }
    }
    return customer;
  },
  create: (data, userId = null, userRole = null) => {
    const customer = {
      ...data,
      balance: parseFloat(data.opening_balance || 0),
      status: data.status || 'active',
      // Auto-assign to sales person if they're creating it
      assigned_to: userRole === 'sales' ? userId : (data.assigned_to || null),
    };
    return addItem(STORAGE_KEYS.CUSTOMERS, customer);
  },
  update: (id, data, userId = null, userRole = null) => {
    // Check if sales person can update this customer
    if (userRole === 'sales' && userId) {
      const customer = getItem(STORAGE_KEYS.CUSTOMERS, id);
      if (!customer || customer.assigned_to !== userId) {
        throw new Error('You do not have permission to update this customer');
      }
    }
    return updateItem(STORAGE_KEYS.CUSTOMERS, id, data);
  },
  delete: (id, userId = null, userRole = null) => {
    // Check if sales person can delete this customer
    if (userRole === 'sales' && userId) {
      const customer = getItem(STORAGE_KEYS.CUSTOMERS, id);
      if (!customer || customer.assigned_to !== userId) {
        throw new Error('You do not have permission to delete this customer');
      }
    }
    return deleteItem(STORAGE_KEYS.CUSTOMERS, id);
  },
  search: (term, userId = null, userRole = null) => {
    let customers = getItems(STORAGE_KEYS.CUSTOMERS);
    // Filter by sales person if needed
    if (userRole === 'sales' && userId) {
      customers = customers.filter((c) => c.assigned_to === userId);
    }
    const lowerTerm = term.toLowerCase();
    return customers.filter(
      (c) =>
        c.name?.toLowerCase().includes(lowerTerm) ||
        c.phone?.includes(term) ||
        c.address?.toLowerCase().includes(lowerTerm) ||
        c.region?.toLowerCase().includes(lowerTerm)
    );
  },
  updateBalance: (id, amount) => {
    const customer = getItem(STORAGE_KEYS.CUSTOMERS, id);
    if (customer) {
      const newBalance = (customer.balance || 0) + amount;
      updateItem(STORAGE_KEYS.CUSTOMERS, id, { balance: newBalance });
    }
  },
};

export const productService = {
  getAll: () => getItems(STORAGE_KEYS.PRODUCTS),
  getById: (id) => getItem(STORAGE_KEYS.PRODUCTS, id),
  create: (data) => addItem(STORAGE_KEYS.PRODUCTS, data),
  update: (id, data) => updateItem(STORAGE_KEYS.PRODUCTS, id, data),
  delete: (id) => deleteItem(STORAGE_KEYS.PRODUCTS, id),
  getLowStock: () => {
    const products = getItems(STORAGE_KEYS.PRODUCTS);
    return products.filter(
      (p) => (p.stock_qty || 0) <= (p.low_stock_threshold || 10)
    );
  },
  updateStock: (id, quantity, operation = 'subtract') => {
    const product = getItem(STORAGE_KEYS.PRODUCTS, id);
    if (product) {
      const currentStock = product.stock_qty || 0;
      const newStock =
        operation === 'subtract'
          ? currentStock - quantity
          : currentStock + quantity;
      updateItem(STORAGE_KEYS.PRODUCTS, id, {
        stock_qty: Math.max(0, newStock),
      });
      return newStock;
    }
    return null;
  },
};

export const invoiceService = {
  getAll: () => {
    const invoices = getItems(STORAGE_KEYS.INVOICES);
    // Sort by date, newest first
    return invoices.sort((a, b) => {
      const dateA = new Date(a.created_at || 0);
      const dateB = new Date(b.created_at || 0);
      return dateB - dateA;
    });
  },
  getById: (id) => {
    const invoice = getItem(STORAGE_KEYS.INVOICES, id);
    if (invoice) {
      // Populate product details
      const products = getItems(STORAGE_KEYS.PRODUCTS);
      invoice.items = invoice.items.map((item) => {
        const product = products.find((p) => p.id === item.product_id);
        return {
          ...item,
          product_name: product?.name_urdu || product?.name || 'Unknown',
          product_name_english: product?.name || 'Unknown',
          product_unit: product?.unit || '',
        };
      });
    }
    return invoice;
  },
  getByCustomer: (customerId, userId = null, userRole = null) => {
    // Check if sales person can access this customer
    if (userRole === 'sales' && userId) {
      const customer = customerService.getById(customerId, userId, userRole);
      if (!customer) {
        return []; // Sales person cannot access this customer's invoices
      }
    }
    const invoices = getItems(STORAGE_KEYS.INVOICES);
    return invoices.filter((inv) => inv.customer_id === customerId);
  },
  create: (data, userId = null, userRole = null) => {
    const { customer_id, items, discount = 0, tax = 0 } = data;
    
    // Check if sales person can create invoice for this customer
    if (userRole === 'sales' && userId) {
      const customer = customerService.getById(customer_id, userId, userRole);
      if (!customer) {
        throw new Error('You do not have permission to create invoice for this customer');
      }
    }

    // Check credit limit
    const customer = customerService.getById(customer_id);
    if (!customer) throw new Error('Customer not found');

    const totalAmount = invoiceService.calculateTotal(items, discount, tax);
    const creditLimit = customer.credit_limit || 0;
    const currentBalance = customer.balance || 0;
    const newBalance = currentBalance + totalAmount;

    if (creditLimit > 0 && newBalance > creditLimit) {
      throw new Error(
        `Credit limit exceeded. Current: ${currentBalance}, Limit: ${creditLimit}, New: ${newBalance}`
      );
    }

    // Check stock
    const products = getItems(STORAGE_KEYS.PRODUCTS);
    for (const item of items) {
      const product = products.find((p) => p.id === item.product_id);
      if (!product) throw new Error(`Product ${item.product_id} not found`);
      if ((product.stock_qty || 0) < item.quantity) {
        throw new Error(
          `Insufficient stock for ${product.name}. Available: ${product.stock_qty}`
        );
      }
    }

    // Get next invoice number
    const invoices = getItems(STORAGE_KEYS.INVOICES);
    const invoiceNumber = `INV-${String(invoices.length + 1).padStart(4, '0')}`;

    // Create invoice
    const now = new Date();
    const invoice = {
      invoice_number: invoiceNumber,
      customer_id,
      items: items.map((item) => {
        const product = products.find((p) => p.id === item.product_id);
        return {
          product_id: item.product_id,
          quantity: parseFloat(item.quantity),
          price: parseFloat(item.price),
          total: parseFloat(item.quantity) * parseFloat(item.price),
          product_name: product?.name_urdu || product?.name || 'Unknown',
          product_name_english: product?.name || 'Unknown',
          product_unit: product?.unit || '',
        };
      }),
      subtotal: invoiceService.calculateSubtotal(items),
      discount: parseFloat(discount),
      tax: parseFloat(tax),
      total_amount: totalAmount,
      paid_amount: 0,
      status: 'unpaid',
      created_at: now.toISOString(),
      updated_at: now.toISOString(),
    };

    // Update stock
    for (const item of items) {
      productService.updateStock(item.product_id, item.quantity, 'subtract');
    }

    // Update customer balance
    customerService.updateBalance(customer_id, totalAmount);

    return addItem(STORAGE_KEYS.INVOICES, invoice);
  },
  recordPayment: (data) => {
    const { invoice_id, customer_id, amount, payment_date, method } = data;
    const invoice = getItem(STORAGE_KEYS.INVOICES, invoice_id);
    if (!invoice) throw new Error('Invoice not found');

    const paymentAmount = parseFloat(amount);
    const newPaidAmount = (invoice.paid_amount || 0) + paymentAmount;
    const totalAmount = invoice.total_amount || 0;

    let status = 'unpaid';
    if (newPaidAmount >= totalAmount) {
      status = 'paid';
    } else if (newPaidAmount > 0) {
      status = 'partially_paid';
    }

    // Update invoice
    updateItem(STORAGE_KEYS.INVOICES, invoice_id, {
      paid_amount: newPaidAmount,
      status,
    });

    // Record payment
    const payment = {
      invoice_id,
      customer_id,
      amount: paymentAmount,
      payment_date: payment_date || new Date().toISOString(),
      method: method || 'cash',
    };
    addItem(STORAGE_KEYS.PAYMENTS, payment);

    // Update customer balance
    customerService.updateBalance(customer_id, -paymentAmount);

    return payment;
  },
  getOutstanding: (userId = null, userRole = null) => {
    const invoices = invoiceService.getAll(userId, userRole);
    return invoices.filter(
      (inv) => (inv.total_amount || 0) > (inv.paid_amount || 0)
    );
  },
  getAgingReport: (userId = null, userRole = null) => {
    const outstanding = invoiceService.getOutstanding(userId, userRole);
    const now = new Date();

    return outstanding.map((inv) => {
      const invDate = new Date(inv.created_at);
      const daysDiff = Math.floor((now - invDate) / (1000 * 60 * 60 * 24));
      const outstandingAmount = (inv.total_amount || 0) - (inv.paid_amount || 0);

      let ageCategory = '0-30';
      if (daysDiff > 60) ageCategory = '60+';
      else if (daysDiff > 30) ageCategory = '31-60';

      return {
        ...inv,
        days_old: daysDiff,
        age_category: ageCategory,
        outstanding_amount: outstandingAmount,
      };
    });
  },
  getSalesReport: (startDate, endDate, userId = null, userRole = null) => {
    let invoices = invoiceService.getAll(userId, userRole);
    
    // If no dates provided or invalid, return all invoices
    if (!startDate || !endDate) {
      return invoices;
    }
    
    try {
      const start = new Date(startDate);
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);

      return invoices.filter((inv) => {
        if (!inv.created_at) return false;
        const invDate = new Date(inv.created_at);
        // Check if date is valid
        if (isNaN(invDate.getTime())) return false;
        return invDate >= start && invDate <= end;
      });
    } catch (error) {
      console.error('Error filtering sales report:', error);
      // Return all invoices if date filtering fails
      return invoices;
    }
  },
  calculateSubtotal: (items) => {
    return items.reduce((sum, item) => {
      return sum + (parseFloat(item.quantity) || 0) * (parseFloat(item.price) || 0);
    }, 0);
  },
  calculateTotal: (items, discount, tax) => {
    const subtotal = invoiceService.calculateSubtotal(items);
    const discountAmount = (subtotal * parseFloat(discount)) / 100;
    const afterDiscount = subtotal - discountAmount;
    const taxAmount = (afterDiscount * parseFloat(tax)) / 100;
    return afterDiscount + taxAmount;
  },
};

export const orderService = {
  getAll: () => getItems(STORAGE_KEYS.ORDERS),
  getById: (id) => getItem(STORAGE_KEYS.ORDERS, id),
  getByCustomer: (customerId) => {
    const orders = getItems(STORAGE_KEYS.ORDERS);
    return orders.filter((o) => o.customer_id === customerId);
  },
  create: (data) => {
    const orders = getItems(STORAGE_KEYS.ORDERS);
    const orderNumber = `ORD-${String(orders.length + 1).padStart(4, '0')}`;
    
    const order = {
      ...data,
      order_number: orderNumber,
      status: data.status || 'pending',
      items: data.items.map((item) => ({
        product_id: item.product_id,
        quantity: parseFloat(item.quantity),
        price: parseFloat(item.price),
        total: parseFloat(item.quantity) * parseFloat(item.price),
      })),
      subtotal: orderService.calculateSubtotal(data.items),
      discount: parseFloat(data.discount) || 0,
      tax: parseFloat(data.tax) || 0,
      total_amount: orderService.calculateTotal(data.items, data.discount || 0, data.tax || 0),
    };
    
    return addItem(STORAGE_KEYS.ORDERS, order);
  },
  update: (id, data) => updateItem(STORAGE_KEYS.ORDERS, id, data),
  delete: (id) => deleteItem(STORAGE_KEYS.ORDERS, id),
  convertToInvoice: (orderId) => {
    const order = getItem(STORAGE_KEYS.ORDERS, orderId);
    if (!order) throw new Error('Order not found');
    if (order.status === 'converted') throw new Error('Order already converted to invoice');
    
    // Check credit limit
    const customer = customerService.getById(order.customer_id);
    if (!customer) throw new Error('Customer not found');

    const totalAmount = order.total_amount;
    const creditLimit = customer.credit_limit || 0;
    const currentBalance = customer.balance || 0;
    const newBalance = currentBalance + totalAmount;

    if (creditLimit > 0 && newBalance > creditLimit) {
      throw new Error(
        `Credit limit exceeded. Current: ${currentBalance}, Limit: ${creditLimit}, New: ${newBalance}`
      );
    }

    // Check stock
    const products = getItems(STORAGE_KEYS.PRODUCTS);
    for (const item of order.items) {
      const product = products.find((p) => p.id === item.product_id);
      if (!product) throw new Error(`Product ${item.product_id} not found`);
      if ((product.stock_qty || 0) < item.quantity) {
        throw new Error(
          `Insufficient stock for ${product.name}. Available: ${product.stock_qty}`
        );
      }
    }

    // Get next invoice number
    const invoices = getItems(STORAGE_KEYS.INVOICES);
    const invoiceNumber = `INV-${String(invoices.length + 1).padStart(4, '0')}`;

    // Create invoice
    const invoice = {
      invoice_number: invoiceNumber,
      customer_id: order.customer_id,
      items: order.items.map((item) => ({
        product_id: item.product_id,
        quantity: parseFloat(item.quantity),
        price: parseFloat(item.price),
        total: parseFloat(item.quantity) * parseFloat(item.price),
      })),
      subtotal: order.subtotal,
      discount: order.discount,
      tax: order.tax,
      total_amount: totalAmount,
      paid_amount: 0,
      status: 'unpaid',
    };

    const invoiceId = addItem(STORAGE_KEYS.INVOICES, invoice);

    // Update stock
    for (const item of order.items) {
      productService.updateStock(item.product_id, item.quantity, 'subtract');
    }

    // Update customer balance
    customerService.updateBalance(order.customer_id, totalAmount);

    // Update order status
    updateItem(STORAGE_KEYS.ORDERS, orderId, { 
      status: 'converted',
      invoice_id: invoiceId,
    });
    
    return getItem(STORAGE_KEYS.INVOICES, invoiceId);
  },
  calculateSubtotal: (items) => {
    return items.reduce((sum, item) => {
      return sum + (parseFloat(item.quantity) || 0) * (parseFloat(item.price) || 0);
    }, 0);
  },
  calculateTotal: (items, discount, tax) => {
    const subtotal = orderService.calculateSubtotal(items);
    const discountAmount = (subtotal * parseFloat(discount)) / 100;
    const afterDiscount = subtotal - discountAmount;
    const taxAmount = (afterDiscount * parseFloat(tax)) / 100;
    return afterDiscount + taxAmount;
  },
};

export const paymentService = {
  getAll: (userId = null, userRole = null) => {
    let payments = getItems(STORAGE_KEYS.PAYMENTS);
    
    // If user is sales person, filter payments by their customers
    if (userRole === 'sales' && userId) {
      const customers = customerService.getAll(userId, userRole);
      const customerIds = customers.map(c => c.id);
      payments = payments.filter(p => customerIds.includes(p.customer_id));
    }
    
    return payments;
  },
  getByCustomer: (customerId, userId = null, userRole = null) => {
    // Check if sales person can access this customer
    if (userRole === 'sales' && userId) {
      const customer = customerService.getById(customerId, userId, userRole);
      if (!customer) {
        return []; // Sales person cannot access this customer's payments
      }
    }
    const payments = getItems(STORAGE_KEYS.PAYMENTS);
    return payments.filter((p) => p.customer_id === customerId);
  },
};

export const settingsService = {
  get: () => {
    const settings = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    return settings ? JSON.parse(settings) : {};
  },
  update: (data) => {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(data));
  },
};

export const dashboardService = {
  getStats: (userId = null, userRole = null) => {
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    let invoices = invoiceService.getAll(userId, userRole);
    const products = getItems(STORAGE_KEYS.PRODUCTS);
    const customers = customerService.getAll(userId, userRole);

    // Today's sales
    const todaySales = invoices
      .filter((inv) => {
        const invDate = new Date(inv.created_at);
        return invDate >= todayStart;
      })
      .reduce((sum, inv) => sum + (inv.total_amount || 0), 0);

    // Monthly sales
    const monthlySales = invoices
      .filter((inv) => {
        const invDate = new Date(inv.created_at);
        return invDate >= monthStart;
      })
      .reduce((sum, inv) => sum + (inv.total_amount || 0), 0);

    // Total outstanding
    const outstanding = invoiceService.getOutstanding(userId, userRole);
    const totalOutstanding = outstanding.reduce(
      (sum, inv) => sum + ((inv.total_amount || 0) - (inv.paid_amount || 0)),
      0
    );

    // Low stock
    const lowStockProducts = productService.getLowStock();

    // Top selling products
    const productSales = {};
    invoices.forEach((inv) => {
      inv.items?.forEach((item) => {
        const productId = item.product_id;
        if (!productSales[productId]) {
          productSales[productId] = { id: productId, quantity: 0, revenue: 0 };
        }
        productSales[productId].quantity += item.quantity || 0;
        productSales[productId].revenue += item.total || 0;
      });
    });

    const topSelling = Object.values(productSales)
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 5)
      .map((item) => {
        const product = products.find((p) => p.id === item.id);
        return {
          ...item,
          name: product?.name || 'Unknown',
        };
      });

    // Recent invoices
    const recentInvoices = invoices
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
      .slice(0, 10);

    // Recent payments
    const payments = getItems(STORAGE_KEYS.PAYMENTS);
    const recentPayments = payments
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
      .slice(0, 10);

    return {
      todaySales,
      monthlySales,
      totalOutstanding,
      lowStockCount: lowStockProducts.length,
      lowStockProducts: lowStockProducts.slice(0, 5),
      topSelling,
      recentInvoices,
      recentPayments,
    };
  },
};
