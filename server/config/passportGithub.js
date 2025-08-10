const GitHubStrategy = require('passport-github2');
const User = require('../models/User');

module.exports = (passport) => {
    passport.use(
        new GitHubStrategy({
            clientID: process.env.GITHUB_CLIENT_ID,
            clientSecret: process.env.GITHUB_CLIENT_SECRET,
            callbackURL: "/auth/github/callback",
            scope: ['user:email'], 
            passReqToCallback: false
        }, async (accessToken, refreshToken, profile, done) => {
            try {
                console.log('GitHub Profile:', profile); 
                
                const email = profile.emails && profile.emails[0] 
                    ? profile.emails[0].value 
                    : `${profile.username}@github.local`; 
                
                const existingUser = await User.findOne({
                    $or: [
                        { providerID: profile.id, provider: 'github' },
                        { email: email },
                        { username: profile.username }
                    ]
                });
                
                if (existingUser) {
                    if (existingUser.provider !== 'github') {
                        existingUser.provider = 'github';
                        existingUser.providerID = profile.id;
                        existingUser.avatar = profile.photos[0].value;
                        existingUser.username = profile.username;
                        await existingUser.save();
                    }
                    return done(null, existingUser);
                }
                
                const user = await User.create({
                    provider: 'github',
                    providerID: profile.id,
                    email: email,
                    name: profile.displayName || profile.username,
                    avatar: profile.photos[0].value,
                    username: profile.username, 
                    isVerified: profile.emails && profile.emails[0] ? true : false 
                });
                
                done(null, user);
            } catch (error) {
                console.error('GitHub OAuth Error:', error);
                done(error, null);
            }
        })
    );
    
    
};
