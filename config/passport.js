//  Dependencies
const passport = require('passport');
const GitHubStrategy = require('passport-github2').Strategy;
const User = require('../models/User');

// Configure the GitHub strategy for use by Passport
passport.use(
  new GitHubStrategy(
    {
        // GitHub OAuth credentials from environment variables
      clientID: process.env.GITHUB_CLIENT_ID,
      clientSecret: process.env.GITHUB_CLIENT_SECRET,
      callbackURL: process.env.GITHUB_CALLBACK_URL,
    },

    //
    async (accessToken, refreshToken, profile, done) => {
      try {
        const email = profile.emails?.[0]?.value;

        if (!email) {
          return done(null, false, {
            message: 'No email found from GitHub profile.',
          });
        }

        // Check if a user with the same email already exists in the database
        let user = await User.findOne({ email });

        if (user) {
          // Existing user found by email.
          // Link GitHub ID if it is not already stored.
          if (!user.githubId) {
            user.githubId = profile.id;
            await user.save();
          }

          return done(null, user);
        }

        // No existing user found, so create a new GitHub-based user.
        user = await User.create({
          username: profile.username,
          email,
          githubId: profile.id,
        });

        return done(null, user);
      } catch (err) {
        return done(err, null);
      }
    }
  )
);

module.exports = passport;