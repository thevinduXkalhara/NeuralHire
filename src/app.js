
const express = require('express');
const path = require('path');

const app = express();

// EJS configuration

app.set('view engine', 'ejs');

app.set('views', path.join(__dirname, 'views'));

// Static files configuration

app.use(express.static(path.join(__dirname, 'public')));

// Homepage route

app.get('/', (req, res) => {
    res.render('home/index', {
        projectName: 'Neural Hire'
    });
});

// Login page route

app.get('/login', (req, res) => {
    res.render('auth/login');
});

// Registration page route

app.get('/register', (req, res) => {
    res.render('auth/register');
});


// Dashboard development previews

if (
    process.env.ENABLE_UI_PREVIEWS === 'true' &&
    process.env.NODE_ENV !== 'production'
) {

    // Client Dashboard

    app.get('/client/dashboard', (req, res) => {
        res.render('client/dashboard');
    });

    // Freelancer Dashboard

    app.get('/freelancer/dashboard', (req, res) => {
        res.render('freelancer/dashboard');
    });

    // Administrator Dashboard

    app.get('/admin/dashboard', (req, res) => {
        res.render('admin/dashboard');
    });

        // Manager Dashboard

    app.get('/manager/dashboard', (req, res) => {
        res.render('manager/dashboard');
    });

        // Project Management

    app.get('/projects', (req, res) => {
        res.render('projects/index');
    });

        // Assignments, Payments and Reviews

    app.get('/management', (req, res) => {
        res.render('management/index');
    });

        // Services page route

    app.get('/services', (req, res) => {
        res.render('services/index');
    });

        // About Us page route

    app.get('/about', (req, res) => {
        res.render('about/index');
    });    

}

module.exports = app;
