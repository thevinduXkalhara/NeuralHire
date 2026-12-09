require('dotenv').config();

const express = require('express');
const path = require('path');
const projects = require('./models/previewProjects');

const app = express();

const session = require('express-session');

//body parser config
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

//sessions config
if (!process.env.SESSION_SECRET) {
    throw new Error('SESSION_SECRET is missing in .env');
}

app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,

    cookie: {
        httpOnly: true,
        secure: false,
        sameSite: 'lax',
        maxAge: 1000 * 60 * 60 * 24
    }
}));

// Make logged-in user available to EJS pages
app.use((req, res, next) => {
    res.locals.user = req.session.user || null;
    next();
});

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
    res.render('auth/login',{
        error: null
    });
});

// Registration page route

app.get('/register', (req, res) => {
    res.render('auth/register',{
        error:null
    });
});

//role authorization
const { requireAuth } = require('./middleware/auth.middleware');

const { requireRole } = require('./middleware/role.middleware');




// Client Dashboard

app.get('/client/dashboard',
    requireAuth,
    requireRole('client'),
    (req, res) => {
        res.render('client/dashboard');
    }
);

// Freelancer Dashboard

app.get('/freelancer/dashboard',
    requireAuth,
    requireRole('freelancer'),
    (req, res) => {
        res.render('freelancer/dashboard');
    }
);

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
// Administrator Dashboard

app.get('/admin/dashboard',
    requireAuth,
    requireRole('admin', 'administrator'),
    (req, res) => {
        res.render('admin/dashboard');
    }
);

// Manager Dashboard

app.get('/manager/dashboard',
    requireAuth,
    requireRole('manager'),
    (req, res) => {
        res.render('manager/dashboard');
    }
);

// Dashboard development previews

if (
    process.env.ENABLE_UI_PREVIEWS === 'true' &&
    process.env.NODE_ENV !== 'production'
) {

      // Project 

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

//Updated
// 9. API routes

// Skills API
const skillsRoutes = require('./modules/skills/skills.routes');

app.use('/api/skills', skillsRoutes);

// Services API
const servicesRoutes = require('./modules/services/services.routes');

app.use('/api/services', servicesRoutes);

// Authentication API

const authRoutes = require('./modules/auth/auth.routes');

app.use('/api/auth', authRoutes);

// Projects API

const projectsRoutes = require('./modules/projects/projects.routes');

app.use('/api/projects', projectsRoutes);


module.exports = app;
//Dashboard API
app.get('/dashboard/client', (req, res) => {
    res.render('client/dashboard');
});

app.get('/dashboard/freelancer', (req, res) => {
    res.render('freelancer/dashboard');
});



// Proposals API
const proposalsRoutes = require('./modules/proposals/proposals.routes');
app.use('/api/proposals', proposalsRoutes);

// Dashboard routes (with browser cache disabled)
app.get('/dashboard/client', (req, res) => {
    res.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    res.render('client/dashboard');
});

app.get('/dashboard/freelancer', (req, res) => {
    res.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    res.render('freelancer/dashboard');
});

module.exports = app;







