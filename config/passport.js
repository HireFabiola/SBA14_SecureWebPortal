// Dependencies
const passport = require('passport');
const GitHubStrategy = require('passport-github2').Strategy;
const User = require('../models/User');

// Configure GitHub OAuth strategy for Passport
passport.use(
  new GitHubStrategy(
    {
      // GitHub OAuth credentials from .env
      clientID: process.env.GITHUB_CLIENT_ID,
      clientSecret: process.env.GITHUB_CLIENT_SECRET,
      callbackURL: process.env.GITHUB_CALLBACK_URL,

      // Request access to user email
      scope: ['user:email'],
    },

    // Verify callback
    async (accessToken, refreshToken, profile, done) => {
      try {

        // DEBUGGING LOGS
        console.log('GITHUB PROFILE ID:', profile.id);
        console.log('GITHUB USERNAME:', profile.username);
        console.log('GITHUB EMAILS:', profile.emails);

        // Attempt to retrieve GitHub email
        const email = profile.emails?.[0]?.value;

        // Fail authentication if no email is returned
        if (!email) {
          console.log('NO EMAIL FOUND FROM GITHUB PROFILE');

          return done(null, false, {
            message: 'No email found from GitHub profile.',
          });
        }

        // Check whether user already exists by email
        let user = await User.findOne({ email });

        // Existing user found
        if (user) {

          // Link GitHub account if githubId is not already stored
          if (!user.githubId) {
            user.githubId = profile.id;
            await user.save();
          }

          console.log('EXISTING USER FOUND:', user.email);

          return done(null, user);
        }

        // No user found → create new GitHub-based user
        user = await User.create({
          username: profile.username,
          email,
          githubId: profile.id,
        });

        console.log('NEW GITHUB USER CREATED:', user.email);

        return done(null, user);

      } catch (err) {

        console.log('GITHUB STRATEGY ERROR:', err);

        return done(err, null);
      }
    }
  )
);

module.exports = passport;