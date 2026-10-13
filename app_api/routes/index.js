const express = require('express'); // Express app
const router = express.Router();    // Router logic
const jwt = require('jsonwebtoken'); // Enable JSON Web Tokens

// This is where we import the controllers we will route
const tripsController = require('../controllers/trips');
const authController = require('../controllers/authentication');

// Method to authenticate our JWT
// Runs as middleware in front of every route that changes data.
// Pulls the token out of the "Authorization: Bearer <token>" header and
// verifies its signature and expiration with the secret from .env.
// next() is only called when the token is valid; every failure path
// ends the request with a 401 so the controller never runs.
function authenticateJWT(req, res, next) {
    // console.log('In Middleware');

    const authHeader = req.headers['authorization'];
    // console.log('Auth Header: ' + authHeader);

    if (authHeader == null) {
        console.log('Auth Header Required but NOT PRESENT!');
        return res
            .status(401)
            .json({ message: 'Authorization header required' });
    }

    const headers = authHeader.split(' ');
    if (headers.length < 2 || headers[0] !== 'Bearer') {
        console.log('Not enough tokens in Auth Header: ' + headers.length);
        return res
            .status(401)
            .json({ message: 'Authorization header must be: Bearer <token>' });
    }

    const token = headers[1];
    // console.log('Token: ' + token);

    if (!token) {
        console.log('Null Bearer Token');
        return res
            .status(401)
            .json({ message: 'Bearer token missing' });
    }

    // console.log(process.env.JWT_SECRET);
    // console.log(jwt.decode(token));
    jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] }, (err, verified) => {
        if (err) {
            console.log('Token Validation Error: ' + err.message);
            return res
                .status(401)
                .json({ message: 'Token Validation Error!' });
        }
        req.auth = verified; // Set the auth param to the decoded object
        next(); // Token is good, continue on to the controller
    });
}

// define route for registration endpoint
router
    .route('/register')
    .post(authController.register);

// define route for login endpoint
router
    .route('/login')
    .post(authController.login);

// define route for our trips endpoint
router
    .route('/trips')
    .get(tripsController.tripsList)                      // GET Method routes tripsList (public)
    .post(authenticateJWT, tripsController.tripsAddTrip); // POST Method adds a trip (requires JWT)

// GET Method routes tripsFindByCode - requires parameter (public)
// PUT Method routes tripsUpdateTrip - requires parameter and JWT
// DELETE Method routes tripsDeleteTrip - requires parameter and JWT
router
    .route('/trips/:tripCode')
    .get(tripsController.tripsFindByCode)
    .put(authenticateJWT, tripsController.tripsUpdateTrip)
    .delete(authenticateJWT, tripsController.tripsDeleteTrip);

module.exports = router;
