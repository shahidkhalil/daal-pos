import { auth } from '../firebase.js';
import { getUser, generateToken } from '../services/userService.js';

export const login = async (req, res) => {
  try {
    const { email, password, idToken } = req.body;

    if (idToken) {
      // Verify Firebase ID token
      const decodedToken = await auth.verifyIdToken(idToken);
      const user = await getUser(decodedToken.uid);

      if (!user) {
        return res.status(404).json({ error: 'User not found in system' });
      }

      const token = generateToken(user.uid, user.role);

      return res.json({
        token,
        user: {
          uid: user.uid,
          email: user.email,
          name: user.name,
          role: user.role,
        },
      });
    }

    // Legacy email/password (if needed)
    res.status(400).json({ error: 'Please use Firebase Auth ID token' });
  } catch (error) {
    console.error('Login error:', error);
    res.status(401).json({ error: 'Authentication failed' });
  }
};

export const getProfile = async (req, res) => {
  try {
    const user = await getUser(req.user.uid);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({
      uid: user.uid,
      email: user.email,
      name: user.name,
      role: user.role,
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to get profile' });
  }
};
