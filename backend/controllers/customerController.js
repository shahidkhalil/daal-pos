import * as customerService from '../services/customerService.js';

export const createCustomer = async (req, res) => {
  try {
    const id = await customerService.createCustomer(req.body);
    res.status(201).json({ id, message: 'Customer created successfully' });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

export const getCustomer = async (req, res) => {
  try {
    const customer = await customerService.getCustomer(req.params.id);
    if (!customer) {
      return res.status(404).json({ error: 'Customer not found' });
    }
    res.json(customer);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const updateCustomer = async (req, res) => {
  try {
    await customerService.updateCustomer(req.params.id, req.body);
    res.json({ message: 'Customer updated successfully' });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

export const deleteCustomer = async (req, res) => {
  try {
    await customerService.deleteCustomer(req.params.id);
    res.json({ message: 'Customer deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const getAllCustomers = async (req, res) => {
  try {
    const { search } = req.query;
    let customers;
    
    if (search) {
      customers = await customerService.searchCustomers(search);
    } else {
      customers = await customerService.getAllCustomers();
    }
    
    res.json(customers);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
