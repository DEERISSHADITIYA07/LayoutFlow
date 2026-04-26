const express = require('express');
const passport = require('passport');
const router = express.Router();

// Always shows Google account chooser
router.get('/google', passport.authenticate('google', {
  scope: ['profile', 'email'],
  prompt: 'select_account'
}));

router.get('/google/callback',
  passport.authenticate('google', { failureRedirect: '/' }),
  (req, res) => res.redirect(process.env.CLIENT_URL + '/dashboard')
);

router.get('/me', (req, res) => {
  if (req.user) res.json(req.user);
  else res.status(401).json({ message: 'Not logged in' });
});

// Proper logout - destroys session completely
router.get('/logout', (req, res) => {
  req.logout(() => {
    req.session.destroy(() => {
      res.clearCookie('connect.sid');
      res.redirect(process.env.CLIENT_URL);
    });
  });
});

module.exports = router;