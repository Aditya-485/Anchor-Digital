const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const User = require('../models/User');

// Serialize user for session
passport.serializeUser((user, done) => {
  done(null, user._id);
});

// Deserialize user from session
passport.deserializeUser(async (id, done) => {
  try {
    const user = await User.findById(id);
    done(null, user);
  } catch (error) {
    done(error, null);
  }
});

// Google OAuth Strategy
if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_ID !== 'your_google_client_id') {
  passport.use(
    new GoogleStrategy(
      {
        clientID: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        callbackURL: `${process.env.SERVER_URL || 'http://localhost:5000'}/api/auth/google/callback`,
      },
      async (accessToken, refreshToken, profile, done) => {
        try {
          const providerId = profile.id;
          const email = profile.emails?.[0]?.value;

          if (!email) {
            return done(new Error('Email not found in Google profile'), null);
          }

          // Check if user exists by providerId OR email
          let user = await User.findOne({
            $or: [
              { providerId: providerId, provider: 'google' },
              { email: email.toLowerCase() }
            ]
          });

          if (user) {
            // If user exists with local provider, link the social account
            if (user.provider === 'local') {
              user.provider = 'google';
              user.providerId = providerId;
              user.isVerified = true;
              if (profile.photos?.[0]?.value && !user.avatar) {
                user.avatar = profile.photos[0].value;
              }
              await user.save();
            } else if (user.provider === 'google' && user.providerId !== providerId) {
              // Update providerId if it changed
              user.providerId = providerId;
              if (profile.photos?.[0]?.value && !user.avatar) {
                user.avatar = profile.photos[0].value;
              }
              await user.save();
            }
            return done(null, user);
          }

          // Create new user with isVerified: true
          user = await User.create({
            name: profile.displayName || profile.name.givenName + ' ' + profile.name.familyName,
            email: email.toLowerCase(),
            password: undefined, // No password for OAuth users
            avatar: profile.photos?.[0]?.value || '',
            provider: 'google',
            providerId: providerId,
            isVerified: true,
          });

          return done(null, user);
        } catch (error) {
          return done(error, null);
        }
      }
    )
  );
}

module.exports = passport;

