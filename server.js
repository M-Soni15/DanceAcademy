const http = require('node:http');

const hostname = '127.0.0.1';
const PORT = 3000;

const express = require("express"); // express is a popular web framework for Node.js that simplifies the process of building web applications and APIs. It provides a robust set of features for handling HTTP requests, routing, middleware, and more.
const path = require("path");
const { count } = require('node:console');
const e = require('express');
const sqlite3 = require("sqlite3").verbose();
const app = express(); 
const DBFILE = path.join(__dirname, "danceAcademy.db");

app.use(express.urlencoded({ extended: true })); // needed to extract form data sent (posted) by the client
app.use(express.json());         // need this to parse JSON bodies sent by the client
app.use(express.static(__dirname));   // serve HTML, CSS, images, etc.
 
 
// note req and res are the request and response objects that Express provides to handle incoming requests and send responses back to the client
// returning our "home page" when the user visits the root URL
app.get('/',(req, res) =>{
    res.sendFile(__dirname + '/index.html');
});
 
// Example of a simple route that returns a greeting message
app.get('/greeting', (req, res) => {
    res.send('<h1>Hello, welcome to our course!</h1>');
});
 
// Example of a dynamic route that takes a user name as a parameter
app.get("/greeting/:userName", (req, res) => {
    const userName = req.params.userName; // extract the userName parameter from the URL
    res.send(`<h1>Hello, ${userName}! Welcome to our course!</h1>`);
});

// -- Initialize / open the database ---
const db = new sqlite3.Database(DBFILE, err => {
    if (err) {
        console.error('Error opening database:', err);
    } else {
        console.log('Successfully opened database');
    }
});

// Create the applications table if it doesn't exist
db.run(`CREATE TABLE IF NOT EXISTS applications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    applicantName TEXT,
    email TEXT,
    courseName TEXT,
    level TEXT
)`, err => {
    if (err) {
        console.error('Error creating applications table:', err);
    } else {
        console.log('Applications table is ready');
    }
});

// Create the user table if it doesn't exist
db.run(` CREATE TABLE IF NOT EXISTS Users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT,
            password TEXT,
            role TEXT)`, 
            err => {
                if (err) {
                    console.error('Error creating user table:', err);
                } else {
                    console.log('User table is ready');
                }
});

// Create the enrollments table if it doesn't exist
db.run(` CREATE TABLE IF NOT EXISTS Enrollments (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT,
            contact TEXT,
            email TEXT)`, 
            err => {
                if (err) {
                    console.error('Error creating enrollment table:', err);
                } else {
                    console.log('Enrollment table is ready');
                }
});

// Create the dance classes table if it doesn't exist

// Example of an endpoint that returns JSON data about a student
app.get("/api/student", (req, res) => {
 
    const student ={
        id: 1,
        name: "Madh",
        age: 20,
        course: "Bollywood Dance",
        expectedGraduation: "2026-12-31"
    };
    res.json(student);
});

// Example of a dynamic route that takes a user name as a parameter
app.get("/greeting/:firstName/:lastName", (req, res) => {
    const firstName = req.params.firstName; // extract the firstName parameter from the URL
    const lastName = req.params.lastName; // extract the lastName parameter from the URL
    res.send(`<h1>${firstName} ${lastName} has joined our course!</h1>
        <h2>We are glad to have you here ${firstName}.</h2>`);
});

app.post("/apply", (req, res) => {
    const reqBody = req.body;
    const applicant = reqBody.applicantName;
    const email = reqBody.applicantEmail;
    const course = reqBody.selectedCourse;
    const courseLevel = reqBody.courseLevel;

    // Log the received data to the console for debugging purposes
    console.log(`Applicant: ${applicant}`);
    console.log(`Course: ${course}`);
    console.log(`Email: ${email}`);
    console.log(`Level: ${courseLevel}`);

    db.run(`INSERT INTO applications (applicantName, email, courseName, level)
        VALUES (?, ?, ?, ?)`,
        [applicant, email, course, courseLevel],
        err => {
            if (err) {
                console.error('Error inserting application data:', err);
                return res.status(500).send('<h1>Server error saving your application.</h1><p>Please try again later.</p>');
            }

            const ackMessage = `<h1>Thank you, ${applicant}!</h1>
                <p>Your application for the ${course} course has been received.</p>
                <p>We will contact you at ${email} with further details.</p>
                <p><a href=\"/\">Go back to the home page</a></p>`;
            res.send(ackMessage);
        }
    );
});

//  Start the server
// recommend using node --watch server.js to automatically restart the server when you make changes to the code
app.listen(PORT, () => {
    console.log(`User has started the server. Server running: http://localhost:${PORT}/`);
});

app.post("/register", (req, res) => {

    const { username, password, role } = req.body;

    db.run(
        `INSERT INTO Users(username,password,role)
         VALUES(?,?,?)`,
        [username, password, role],

        function(err) {

            if (err) {
                res.send(err.message);
            } else {
                res.send("Registration successful");
            }
        }
    );
});

app.post("/login", (req, res) => {

    const { username, password } = req.body;

    db.get(
        `SELECT * FROM Users
         WHERE username=? AND password=?`,
        [username, password],

        (err, row) => {

            if (row) {
                res.json(row);
            } else {
                res.json(null);
            }
        }
    );
});


app.post("/enroll", (req, res) => {

    const { name, contact, email } = req.body;

    db.run(
        `INSERT INTO Enrollments(name,contact,email)
         VALUES(?,?,?)`,
        [name, contact, email],

        function(err) {

            if (err) {
                res.send(err.message);
            } else {
                res.send("Enrollment successful");
            }
        });
});

// --- FETCH STUDENT DATA ROUTE ---
app.get('/get-student', (req, res) => {
    // For this assignment, we'll fetch a specific student's info
    db.all("SELECT id, username as name FROM Users WHERE role='student'", (err, rows) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json(rows);
    });
});

app.listen(3000, () => console.log('Server running on http://localhost:3000'));





