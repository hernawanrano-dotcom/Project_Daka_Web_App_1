const bcrypt = require('bcryptjs');

const hash = '$2a$10$N9qo8uLOickgx2ZMRZoMy.MuY9qo8uLOickgx2ZMRZoMyM';
const password = '123456';

bcrypt.compare(password, hash, (err, result) => {
    console.log('Password match:', result);
    if (err) console.log('Error:', err);
});