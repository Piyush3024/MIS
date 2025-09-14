// import passport from 'passport';
// import GoogleStrategy from 'passport-google-oauth20';
// import GitHubStrategy from 'passport-github2';
// import { oauthCallback } from '../controllers/auth.controller.js';

// passport.serializeUser((user, done) => {
//   done(null, user.user_id);
// });

// passport.deserializeUser(async (id, done) => {
//   try {
//     const user = await prisma.user.findUnique({ where: { user_id: id } });
//     done(null, user);
//   } catch (err) {
//     done(err, null);
//   }
// });

// passport.use(new GoogleStrategy({
//   clientID: process.env.GOOGLE_CLIENT_ID,
//   clientSecret: process.env.GOOGLE_CLIENT_SECRET,
//   callbackURL: `${process.env.SERVER_URL}/api/auth/google/callback`
// }, (accessToken, refreshToken, profile, done) => {
//   oauthCallback(profile, 'google', done);
// }));

// passport.use(new GitHubStrategy({
//   clientID: process.env.GITHUB_CLIENT_ID,
//   clientSecret: process.env.GITHUB_CLIENT_SECRET,
//   callbackURL: `${process.env.SERVER_URL}/api/auth/github/callback`
// }, (accessToken, refreshToken, profile, done) => {
//   oauthCallback(profile, 'github', done);
// }));