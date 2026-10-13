const mongoose = require('mongoose');
const passport = require('passport');
const User = require('../models/user');

// POST: /register - Creates a new user and returns a JWT for them
// Regardless of outcome, response must include HTTP status code
// and JSON message to the requesting client
const register = async (req, res) => {
    // Validate message to ensure that all parameters are present
    if (!req.body.name || !req.body.email || !req.body.password) {
        return res
            .status(400)
            .json({ message: 'All fields required' });
    }

    try {
        const user = new User(
            {
                name: req.body.name,      // Set User name
                email: req.body.email     // Set e-mail address
            });
        user.setPassword(req.body.password); // Set salt and hash from password
        const q = await user.save();

        if (!q) { // Database returned no data
            return res
                .status(400)
                .json({ message: 'User could not be created' });
        } else { // Return new user token
            const token = user.generateJWT();
            return res
                .status(201) // 201 Created
                .json({ token });
        }
    } catch (err) {
        // Express 4 does not catch errors thrown by async handlers, so an
        // uncaught save() error would leave the request hanging. A duplicate
        // email trips the unique index on the users collection (code 11000).
        if (err.code === 11000) {
            return res
                .status(409) // 409 Conflict
                .json({ message: 'A user with that email already exists' });
        }
        return res
            .status(500)
            .json({ message: 'Error registering user', error: err.message });
    }
};

// POST: /login - Checks email and password, returns a JWT on success
const login = (req, res) => {
    // Validate message to ensure that email and password are present.
    if (!req.body.email || !req.body.password) {
        return res
            .status(400)
            .json({ message: 'All fields required' });
    }

    // Delegate authentication to passport module
    passport.authenticate('local', { session: false }, (err, user, info) => {
        if (err) {
            // Error in Authentication Process
            return res
                .status(404)
                .json(err);
        }

        if (user) { // Auth succeeded - generate JWT and return to caller
            const token = user.generateJWT();
            return res
                .status(200)
                .json({ token });
        } else { // Auth failed return error
            return res
                .status(401)
                .json(info);
        }
    })(req, res);
};

// Export methods that drive endpoints.
module.exports = {
    register,
    login
};
