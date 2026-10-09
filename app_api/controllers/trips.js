const mongoose = require('mongoose');
const Trip = require('../models/travlr'); // Register model
const Model = mongoose.model('trips');

// GET: /trips - lists all the trips
// Regardless of outcome, response must include HTTP status code
// and JSON message to the requesting client
const tripsList = async (req, res) => {
    try {
        const q = await Model
            .find({}) // No filter, return all records
            .exec();

        // Uncomment the following line to show results of query
        // on the console
        // console.log(q);

        if (!q) { // Database returned no data
            return res
                .status(404)
                .json({ message: 'No trips found' });
        } else { // Return resulting trip list
            return res
                .status(200)
                .json(q);
        }
    } catch (err) { // Database or query error
        return res
            .status(500)
            .json({ message: 'Error retrieving trips', error: err.message });
    }
};

// GET: /trips/:tripCode - lists a single trip
// Regardless of outcome, response must include HTTP status code
// and JSON message to the requesting client
const tripsFindByCode = async (req, res) => {
    try {
        const q = await Model
            .find({ 'code': req.params.tripCode }) // Return single record
            .exec();

        // Uncomment the following line to show results of query
        // on the console
        // console.log(q);

        // find() returns an empty array (not null) when nothing matches,
        // so check the length to report a missing trip correctly
        if (!q || q.length === 0) { // Database returned no data
            return res
                .status(404)
                .json({ message: `Trip not found for code ${req.params.tripCode}` });
        } else { // Return resulting trip
            return res
                .status(200)
                .json(q);
        }
    } catch (err) { // Database or query error
        return res
            .status(500)
            .json({ message: 'Error retrieving trip', error: err.message });
    }
};

// POST: /trips - Adds a new Trip
// Regardless of outcome, response must include HTTP status code
// and JSON message to the requesting client
const tripsAddTrip = async (req, res) => {
    try {
        const newTrip = new Trip({
            code: req.body.code,
            name: req.body.name,
            length: req.body.length,
            start: req.body.start,
            resort: req.body.resort,
            perPerson: req.body.perPerson,
            image: req.body.image,
            description: req.body.description
        });

        const q = await newTrip.save();

        // Uncomment the following line to show results of operation
        // on the console
        // console.log(q);

        return res
            .status(201) // 201 Created
            .json(q);
    } catch (err) { // Validation (missing field) or database error
        return res
            .status(400)
            .json({ message: 'Error adding trip', error: err.message });
    }
};

// PUT: /trips/:tripCode - Updates an existing Trip
// Regardless of outcome, response must include HTTP status code
// and JSON message to the requesting client
const tripsUpdateTrip = async (req, res) => {
    // Uncomment for debugging
    // console.log(req.params);
    // console.log(req.body);

    try {
        const q = await Model
            .findOneAndUpdate(
                { 'code': req.params.tripCode },
                {
                    code: req.body.code,
                    name: req.body.name,
                    length: req.body.length,
                    start: req.body.start,
                    resort: req.body.resort,
                    perPerson: req.body.perPerson,
                    image: req.body.image,
                    description: req.body.description
                },
                // Return the updated document instead of the original, and
                // apply the schema's validation rules to the update.
                // (Mongoose 9 deprecates the older { new: true } option.)
                { returnDocument: 'after', runValidators: true }
            )
            .exec();

        if (!q) { // No trip matched the code
            return res
                .status(404)
                .json({ message: `Trip not found for code ${req.params.tripCode}` });
        } else { // Return resulting updated trip
            return res
                .status(200)
                .json(q);
        }
    } catch (err) { // Validation or database error
        return res
            .status(400)
            .json({ message: 'Error updating trip', error: err.message });
    }
};

// DELETE: /trips/:tripCode - Deletes an existing Trip
// Regardless of outcome, response must include HTTP status code
// and JSON message to the requesting client
const tripsDeleteTrip = async (req, res) => {
    try {
        const q = await Model
            .findOneAndDelete({ 'code': req.params.tripCode })
            .exec();

        if (!q) { // No trip matched the code
            return res
                .status(404)
                .json({ message: `Trip not found for code ${req.params.tripCode}` });
        } else { // Return the trip that was removed
            return res
                .status(200)
                .json(q);
        }
    } catch (err) { // Database error
        return res
            .status(500)
            .json({ message: 'Error deleting trip', error: err.message });
    }
};

module.exports = {
    tripsList,
    tripsFindByCode,
    tripsAddTrip,
    tripsUpdateTrip,
    tripsDeleteTrip
};
