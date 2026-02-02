import { db } from '../firebase.js';
import { createDocument, getDocument, updateDocument, deleteDocument, getAllDocuments, queryDocuments } from './firestoreService.js';

export const createCustomer = async (customerData) => {
  const customer = {
    ...customerData,
    balance: parseFloat(customerData.opening_balance || 0),
    status: customerData.status || 'active',
  };
  const id = await createDocument('customers', customer);
  return id;
};

export const getCustomer = async (id) => {
  return await getDocument('customers', id);
};

export const updateCustomer = async (id, customerData) => {
  await updateDocument('customers', id, customerData);
};

export const deleteCustomer = async (id) => {
  await deleteDocument('customers', id);
};

export const getAllCustomers = async () => {
  return await getAllDocuments('customers', 'name', 'asc');
};

export const searchCustomers = async (searchTerm) => {
  const customers = await getAllCustomers();
  const term = searchTerm.toLowerCase();
  return customers.filter(
    c => c.name?.toLowerCase().includes(term) ||
         c.phone?.includes(term) ||
         c.address?.toLowerCase().includes(term)
  );
};

export const updateCustomerBalance = async (customerId, amount) => {
  const customer = await getCustomer(customerId);
  if (customer) {
    const newBalance = (customer.balance || 0) + amount;
    await updateDocument('customers', customerId, { balance: newBalance });
  }
};

export const checkCreditLimit = async (customerId, amount) => {
  const customer = await getCustomer(customerId);
  if (!customer) return { allowed: false, reason: 'Customer not found' };
  
  const currentBalance = customer.balance || 0;
  const creditLimit = customer.credit_limit || 0;
  const newBalance = currentBalance + amount;

  if (creditLimit > 0 && newBalance > creditLimit) {
    return {
      allowed: false,
      reason: `Credit limit exceeded. Current: ${currentBalance}, Limit: ${creditLimit}, New: ${newBalance}`,
    };
  }

  return { allowed: true };
};
