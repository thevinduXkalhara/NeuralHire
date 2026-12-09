
const express = require('express');
const path = require('path');
const projects = require('./models/previewProjects');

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

    /* Client Profile Preview */

    app.get('/client/profile', (req, res) => {

        res.render('profile/index', {
            profileRole: 'client'
        });

    });

    /* Post New Project Preview */

    app.get('/client/projects/new', (req, res) => {

        res.render('client/post-project');

    });

    /* Freelancer Profile Preview */

    app.get('/freelancer/profile', (req, res) => {

        res.render('profile/index', {
            profileRole: 'freelancer'
        });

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

        res.render('projects/index', {
            projects: projects,
            selectedProjectId: String(req.query.project || '')
        });

    });


    /* Individual Project Details Route */

    app.get('/projects/:id', (req, res) => {

        const project = projects.find(
            item => String(item.id) === req.params.id
        );

        if (!project) {
            return res.status(404).send('Project not found.');
        }

        res.render('projects/details', {
            project: project
        });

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
