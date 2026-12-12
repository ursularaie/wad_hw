const express = require('express');
const pool = require('./database');
const cors = require('cors');
const bcrypt = require('bcrypt');
const cookieParser = require('cookie-parser');
const jwt = require('jsonwebtoken');

const port = process.env.PORT || 3000;

const app = express();

app.use(cors({ origin: 'http://localhost:8080', credentials: true }));
// We need to include "credentials: true" to allow cookies to be represented  
// Also "credentials: 'include'" need to be added in Fetch API in the Vue.js App

app.use(express.json()); // Parses incoming requests with JSON payloads and is based on body-parser.
app.use(cookieParser()); // Parse Cookie header and populate req.cookies with an object keyed by the cookie names.

const secret = "gdgdhdbcb770785rgdzqws"; // use a stronger secret
const maxAge = 60 * 60; //unlike cookies, the expiresIn in jwt token is calculated by seconds not milliseconds

const generateJWT = (id) => {
    return jwt.sign({ id }, secret, { expiresIn: maxAge })
        //jwt.sign(payload, secret, [options, callback]), and it returns the JWT as string
}

app.listen(port, () => {
    console.log("Server is listening to port " + port + "...")
});
//-----------------------------------------------------------------------------------------------------------------------
// All paths for posts


// Get all posts
app.get('/posts', async(req, res) => {
    try {
        console.log("Get posts request has arrived...");
        const posts = await pool.query(
            "SELECT * FROM posts"
        );
        res.json(posts.rows);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: "Failed to fetch posts... );" });
    }
});

// Maybe something that gets a specific post however I think if we have already queried 
// all posts we can get it from there with event.target and our possibly keeping them somewhere like posts = []

// I'd do the event.target thing but since this is a school project I can just add this and not use it if I want 
// to fulfill req

// When using this we only need to get event.target.id and pass it to the route
app.get('/posts/:id', async(req, res) => {
    try {
        console.log("Get a post with route parameter request has arrived...");
        const { id } = req.params;
        const posts = await pool.query( // pool.query runs a single query on the database.
            //$1 is mapped to the first element of { id } (which is just the value of id). 
            "SELECT * FROM posts WHERE id = $1", [id]
        );
        if (posts.rows.length === 0) {
            return res.status(404).json({ error: "Post not found" });
        }
        return res.json(posts.rows[0]); // accessing the single element we get back
        // The res.json() function sends a JSON response. 
        // This method sends a response (with the correct content-type) that is the parameter 
        // converted to a JSON string using the JSON.stringify() method.
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: "Failed to fetch post )=" });
    }
});

// A create path to make new posts aka post.
//  Also need the user name as it's unique so we can use that to query for user id to attach to post
// No need to add date as there is a default now() function set for it
app.post('/posts/newpost', async(req, res) => {
    try {
        const post = req.body; // Get the post content aka the username and post text
        console.log(req.body);
        console.log("Post request has arrived...");
        const userRes = await pool.query("SELECT u.id FROM users u WHERE u.accountName = $1", [post.username]) // Find the id that matches username
        if (userRes.rows.length === 0) { // Just in case if the username is not in users table an error will be returned
            return res.status(404).json({ error: "User not found" });
        }
        const userId = userRes.rows[0].id
        const newPost = await pool.query( // This inserts a new post into the db
            "INSERT INTO posts(userID, postText) VALUES ($1, $2) RETURNING *", [userId, post.body]
        );
        res.status(201).json(newPost.rows[0]); // Sends back reply that the post was created rather than 200='OK'
        // .json formats the response body; newPost has only one row and it's what was returned by pool.query()
        // I dunno if i actually need this becuase it's probably best to query the posts everytime that home page is accssed
        // because other changes may have been made.
    } catch (err) { // Catches errors
        console.error(err.message);
        res.status(500).json({ error: "Failed to create post );" });
    }
});

// A delete path that deletes all posts in db
app.delete('/posts', async(req, res) => {
    try {
        console.log("Delete all posts request has arrived...");
        const deletepost = await pool.query("DELETE FROM posts;");
        res.json(deletepost);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: "Failed to delete all posts )=>" });
    }
});

// A put/create path to update the post
app.put('/posts/:id', async(req, res) => {
    try {
        const { id } = req.params;
        const post = req.body;
        const userRes = await pool.query("SELECT u.id FROM users u WHERE u.accountName = $1", [post.username]) // Find the id that matches username
        if (userRes.rows.length === 0) { // Just in case if the username is not in users table an error will be returned
            return res.status(404).json({ error: "User not found" });
        }
        console.log("update request has arrived");
        userId = userRes.rows[0].id;
        const updatepost = await pool.query(
            "UPDATE posts SET (userID, postText) = ($2, $3) WHERE id = $1", [id, userId, post.body]
        ); // Not changing date as technically post was still created on the same date
        res.json(updatepost);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: "Failed to update post )=" });
    }
});

// A delete path that deletes specific post
app.delete('/posts/:id', async(req, res) => {
    try {
        const { id } = req.params;
        //const post = req.body; // we do not need a body for a delete request
        console.log("Delete a post request has arrived...");
        const deletepost = await pool.query(
            "DELETE FROM posts WHERE id = $1", [id]
        );
        res.json(deletepost);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: "Failed to delete post )=>" });
    }
});

//--------------------------------------------------------------------------------------------------------------------------
// All paths for users

// A post req to sign up
app.post('/auth/signup', async (req, res) => {
    try {
        console.log("a signup request has arrived");
        console.log(req.body);
        const { email, password, username } = req.body;

        const existingUser = await pool.query(
            "SELECT id FROM users WHERE email = $1 OR accountName = $2",
            [email, username]
        );

        if (existingUser.rows.length > 0) {
            return res.status(409).json({ error: "User already exists" });
        }

        const salt = await bcrypt.genSalt(); //  generates the salt, i.e., a random string
        const bcryptPassword = await bcrypt.hash(password, salt) // hash the password and the salt 
        const authUser = await pool.query( // insert the user and the hashed password into the database
            "INSERT INTO users(email, password, accountName) values ($1, $2, $3) RETURNING*", [email, bcryptPassword, username]
        );

        const token = generateJWT(authUser.rows[0].id);

        return res
            .status(201)
            .cookie('jwt', token, { maxAge: maxAge * 1000, httpOnly: true, sameSite: 'lax' })
            .json({
                user_id: authUser.rows[0].id,
                username: authUser.rows[0].accountname ?? authUser.rows[0].accountName
            });
    } catch (err) {
        console.error(err.message);
        return res.status(500).json({ error: "Signup failed" });
    }
});

// A get req to authenticate user when for example they want to delete posts or update them; we can also check if the user 
// has made the post and therefore have the right to delete the post. (PURELY AUTHENTICATION GET)
app.get('/auth/authenticate', async (req, res) => {
    console.log('authentication request has been arrived');
    const token = req.cookies.jwt;

    if (!token) {
        console.log('Author is not authenticated');
        return res.json({ authenticated: false, username: null });
    }

    try {
        jwt.verify(token, secret, async (err, decodedToken) => {
            if (err) {
                console.log(err.message);
                console.log('Token is not verified');
                return res.json({ authenticated: false, username: null });
            }

            console.log('author is authenticated');

            // Option A: If your JWT payload already contains username or accountName
            let username = decodedToken?.username || decodedToken?.accountName || null;

            // Option B: If your JWT payload contains `id` (or `userId`), look up accountName in DB
            if (!username && (decodedToken?.id || decodedToken?.userId)) {
                const userId = decodedToken.id || decodedToken.userId;
                const userRes = await pool.query(
                    "SELECT accountName FROM users WHERE id = $1",
                    [userId]
                );
                username = userRes.rows[0]?.accountName || null;
            }

            return res.json({
                authenticated: true,
                username
            });
        });
    } catch (err) {
        console.error(err.message);
        return res.status(400).json({ authenticated: false, username: null, error: err.message });
    }
});


// A post req to login; attach cookies
app.post('/auth/login', async (req, res) => {
    try {
        console.log("a login request has arrived");
        const { email, password } = req.body;

        // Check if user EXISTS in the database
        const user = await pool.query("SELECT * FROM users WHERE email = $1", [email]);
        if (user.rows.length === 0) {
            return res.status(401).json({ error: "User is not registered" });
        }

        // Compare submitted password with hashed password in database
        const validPassword = await bcrypt.compare(password, user.rows[0].password);
        if (!validPassword) {
            return res.status(401).json({ error: "Incorrect password" });
        }

        const dbUser = user.rows[0];
        //Generate JWT and attach it to an httpOnly cookie
        const token = await generateJWT(user.rows[0].id);
        res
            .status(201)
            .cookie('jwt', token, { maxAge: 6000000, httpOnly: true })
            .json({ 
                id: dbUser.id,
                username: dbUser.accountname ?? dbUser.accountName,
                email: dbUser.email
            });

    } catch (err) {
        res.status(401).json({ error: err.message });
    }
});


// A get req to log user out; remove the cookies
app.get('/auth/logout', (req, res) => {
    console.log('delete jwt request arrived');
    res
        .status(202)
        .clearCookie('jwt')
        .json({ "Msg": "cookie cleared" });
});
//routes for authentication, logging in and logging out here again
