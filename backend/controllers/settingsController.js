import * as settingsService from '../services/settingsService.js';

export const getSettings = async (req, res) => {
  try {
    const settings = await settingsService.getSettings();
    res.json(settings);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const updateSettings = async (req, res) => {
  try {
    await settingsService.updateSettings(req.body);
    res.json({ message: 'Settings updated successfully' });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};
