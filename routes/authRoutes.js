const router = require('express').Router();
const passport = require('passport');
const { signToken } = require('../utils/auth');

// STEP 1:
// Start GitHub OAuth login flow
// Visiting /auth/github redirects user to GitHub login
router.get(
  '/github',
  passport.authenticate('github', {
    scope: ['user:email'],
  })
);

// STEP 2:
// GitHub redirects here after successful login
router.get(
  '/github/callback',
  passport.authenticate('github', {
    session: false,
    failureRedirect: '/login',
  }),
  (req, res) => {
    try {
      // STEP 3:
      // Create JWT for authenticated GitHub user
      const token = signToken(req.user);

      // TEMP TEST RESPONSE
      // Later you may redirect to frontend with token
      res.json({
        message: 'GitHub login successful',
        token,
        user: req.user,
      });
    } catch (err) {
      console.log(err);

      res.status(500).json({
        message: 'GitHub authentication failed',
        error: err.message,
      });
    }
  }
);

module.exports = router;