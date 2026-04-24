const bcrypt = require('bcryptjs');

async function hashPassword() {
    const password = '123456';
    const hash = await bcrypt.hash(password, 10);
    console.log('Hash untuk password "123456":', hash);
}

hashPassword();