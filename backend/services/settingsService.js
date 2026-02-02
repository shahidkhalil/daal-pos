import { createDocument, getDocument, updateDocument } from './firestoreService.js';

const SETTINGS_DOC_ID = 'company_settings';

export const getSettings = async () => {
  const settings = await getDocument('settings', SETTINGS_DOC_ID);
  if (!settings) {
    // Return default settings
    return {
      company_name: 'Daal Distribution Company',
      company_address: '',
      company_phone: '',
      company_email: '',
      invoice_footer: 'Thank you for your business!',
      currency: 'PKR',
      tax_rate: 0,
    };
  }
  return settings;
};

export const updateSettings = async (settingsData) => {
  const existing = await getDocument('settings', SETTINGS_DOC_ID);
  if (existing) {
    await updateDocument('settings', SETTINGS_DOC_ID, settingsData);
  } else {
    await createDocument('settings', { id: SETTINGS_DOC_ID, ...settingsData });
  }
};
