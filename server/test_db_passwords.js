const { Pool } = require('pg');

const passwordsToTry = ['Grant123', 'postgres', 'admin', 'root', '', '123456', '1234', 'password'];

async function attemptConnect(password) {
    const pool = new Pool({
        user: 'postgres',
        host: 'localhost',
        database: 'postgres',
        password: password,
        port: 5432,
    });
    try {
        await pool.query('SELECT NOW()');
        console.log(`SUCCESS! The correct password is: "${password}"`);
        return true;
    } catch (e) {
        // failed
        return false;
    } finally {
        await pool.end();
    }
}

async function testAll() {
    for (let p of passwordsToTry) {
        if (await attemptConnect(p)) {
            process.exit(0);
        }
    }
    console.log("None of the standard passwords worked. Please check your PostgreSQL password.");
}

testAll();
