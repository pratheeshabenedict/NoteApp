const GoogleStrategy = require('passport-google-oauth20');
const User = require('../models/User');

module.exports = (passport) => {
    passport.use(
        new GoogleStrategy({
            clientID: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
            callbackURL: "/auth/google/callback",
            scope: ['profile', 'email'], 
            passReqToCallback: false
        }, async (accessToken, refreshToken, profile, done) => {
            try {
                console.log('Google Profile:', profile); 
                
                const existingUser = await User.findOne({
                    $or: [
                        { providerID: profile.id, provider: 'google' },
                        { email: profile.emails[0].value }
                    ]
                });
                
                if (existingUser) {
                    if (existingUser.provider !== 'google') {
                        existingUser.provider = 'google';
                        existingUser.providerID = profile.id;
                        existingUser.avatar = profile.photos[0].value;
                        await existingUser.save();
                    }
                    return done(null, existingUser);
                }
                
                const user = await User.create({
                    provider: 'google',
                    providerID: profile.id,
                    email: profile.emails[0].value,
                    name: profile.displayName,
                    avatar: profile.photos[0].value,
                    username: profile.emails[0].value.split('@')[0],
                    isVerified: true 
                });
                
                done(null, user);
            } catch (error) {
                console.error('Google OAuth Error:', error);
                done(error, null);
            }
        })
    );
    
   
};