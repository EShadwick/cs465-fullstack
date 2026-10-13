const passport = require('passport');
const LocalStrategy = require('passport-local').Strategy;
const mongoose = require('mongoose');
const Users = require('../models/user');
const User = mongoose.model('users');

// Local strategy: look the user up by email in MongoDB, then check the
// password against the stored salt and hash.
// The same message is returned for an unknown email and a wrong password
// so the API does not reveal which email addresses have accounts.
passport.use(
    new LocalStrategy(
        {
            usernameField: 'email',
        },
        async (username, password, done) => {
            try {
                const q = await User.findOne({ email: username }).exec();
                if (!q || !q.validPassword(password)) {
                    return done(null, false, {
                        message: 'Incorrect email or password.',
                    });
                }
                return done(null, q);
            } catch (err) {
                // Database error, hand it back to the login controller
                return done(err);
            }
        }
    )
);
