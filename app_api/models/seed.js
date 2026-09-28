// Bring in the DB connection and the Trip schema
const Mongoose = require('./db');
const Trip = require('./travlr');

// Read seed data from json file
// Path is resolved from this file's location, so the script works
// no matter which folder it is launched from.
var fs = require('fs');
var path = require('path');
var trips = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'data', 'trips.json'), 'utf8'));

// delete any existing records, then insert seed data
const seedDB = async () => {
    await Trip.deleteMany({});
    await Trip.insertMany(trips);
};

// Close the MongoDB connection and exit
seedDB().then(async () => {
    console.log(`Seeded ${trips.length} trips into the trips collection`);
    await Mongoose.connection.close();
    process.exit(0);
}).catch(async (err) => {
    console.log('Seeding failed: ', err.message);
    await Mongoose.connection.close();
    process.exit(1);
});
