const mongoose = require('mongoose');
const crypto = require('crypto');      // Built-in Node module, no npm install needed
const jwt = require('jsonwebtoken');

// Users who are allowed to log in to the admin SPA.
// The plain-text password is never stored, only a salted hash of it.
const userSchema = new mongoose.Schema({
    email: {
        type: String,
        unique: true,
        required: true
    },
    name: {
        type: String,
        required: true
    },
    hash: String,
    salt: String
});

// Method to set the password on this record.
// A random 16-byte salt is generated for every user, then the password
// is run through PBKDF2 (1000 iterations, 64-byte key, SHA-512).
userSchema.methods.setPassword = function(password) {
    this.salt = crypto.randomBytes(16).toString('hex');
    this.hash = crypto.pbkdf2Sync(password, this.salt,
        1000, 64, 'sha512').toString('hex');
};

// Method to compare entered password against stored hash.
// The same PBKDF2 settings as setPassword must be used or nothing will match.
// timingSafeEqual compares in constant time so response timing does not
// leak how many characters of the hash were correct.
userSchema.methods.validPassword = function(password) {
    if (!this.salt || !this.hash) {
        return false;
    }
    const hash = crypto.pbkdf2Sync(password, this.salt,
        1000, 64, 'sha512').toString('hex');
    return crypto.timingSafeEqual(
        Buffer.from(this.hash, 'hex'),
        Buffer.from(hash, 'hex')
    );
};

// Method to generate a JSON Web Token for the current record
userSchema.methods.generateJWT = function() {
    return jwt.sign(
        { // Payload for our JSON Web Token
            _id: this._id,
            email: this.email,
            name: this.name,
        },
        process.env.JWT_SECRET, // SECRET stored in .env file
        { expiresIn: '1h' });   // Token expires an hour from creation
};

const User = mongoose.model('users', userSchema);
module.exports = User;
