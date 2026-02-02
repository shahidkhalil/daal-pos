// Urdu name mappings for products and common customer names
export const productUrduNames = {
  'Moong Daal': 'مونگ دال',
  'Masoor Daal': 'مسور دال',
  'Chana Daal': 'چنا دال',
  'Toor Daal': 'تور دال',
  'Urad Daal': 'اُرد دال',
  'Arhar Daal': 'ارہر دال',
  'Moong Daal (Split)': 'مونگ دال (پھٹی)',
  'Chana Daal (Split)': 'چنا دال (پھٹی)',
  'Masoor Daal (Whole)': 'مسور دال (مکمل)',
  'Mixed Daal': 'مکس دال',
};

// Function to get Urdu name for a product
export const getProductUrduName = (productName, productData = null) => {
  // If product data is provided and has name_urdu, use it
  if (productData?.name_urdu) {
    return productData.name_urdu;
  }
  // Otherwise use mapping
  return productUrduNames[productName] || productName;
};

// Function to get Urdu name for a customer (if available, otherwise return original)
export const getCustomerUrduName = (customerName, customerData) => {
  return customerData?.name_urdu || customerName;
};
