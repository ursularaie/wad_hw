const Pool = require('pg').Pool;

const pool = new Pool({
    user: "postgres",
    password: "algolekt", //add your password
    database: "WadHw",
    host: "localhost",
    port: "5432"
});

const execute = async (query) => {
    try {
        await pool.connect(); // create a connection
        await pool.query(query); // executes a query
        return true;
    } catch (error) {
        console.error(error.stack);
        return false;
    }
};

/* 
gen_random_uuid() A system function to generate a random Universally Unique IDentifier (UUID)
An example of generated uuid:  32165102-4866-4d2d-b90c-7a2fddbb6bc8
*/

// Define the SQL queries that create the tables in the db if these don't already exists
const createUsersTblQuery = `
    CREATE TABLE IF NOT EXISTS "users" (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    accountName VARCHAR(20) NOT NULL UNIQUE,
    password TEXT NOT NULL,
    email VARCHAR(25) NOT NULL UNIQUE
);`;

const createPostsTblQuery = `
    CREATE TABLE IF NOT EXISTS "posts" (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        userID UUID NOT NULL REFERENCES "users"(id) ON DELETE CASCADE,
        postText VARCHAR(2000) NOT NULL,
        postDate DATE NOT NULL DEFAULT NOW()::DATE
);`;

// This executes the queries in db and once the tables are created the promise prints the text
execute(createUsersTblQuery)
    .then(result => {
        if (result) {
            console.log('Table "users" is created');
        }
        return execute(createPostsTblQuery);
    })
    .then(result => {
        if (result) {
            console.log('Table "posts" is created');
        }
    })
    .catch(err => {
        console.error('Error creating tables:', err);
    });

module.exports = pool;