require('dotenv').config();

const express = require('express');
const path = require('path');
const session = require('express-session');
const projects = require('./models/previewProjects');
const { getProjectById } = require('./modules/projects/projects.model');

const app = express();

// Body parser config
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Sessions config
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
    res.render('auth/login', {
        error: null
    });
});

// Registration page route
app.get('/register', (req, res) => {
    res.render('auth/register', {
        error: null
    });
});

// Role authorization
const { requireAuth } = require('./middleware/auth.middleware');
const { requireRole } = require('./middleware/role.middleware');

// Protected Dashboards
app.get('/client/dashboard',
    requireAuth,
    requireRole('client'),
    (req, res) => {
        res.render('client/dashboard');
    }
);

app.get('/freelancer/dashboard',
    requireAuth,
    requireRole('freelancer'),
    (req, res) => {
        res.render('freelancer/dashboard');
    }
);

app.get('/admin/dashboard',
    requireAuth,
    requireRole('admin', 'administrator'),
    (req, res) => {
        res.render('admin/dashboard');
    }
);

app.get('/manager/dashboard',
    requireAuth,
    requireRole('manager'),
    (req, res) => {
        res.render('manager/dashboard');
    }
);

// Dashboard routes (with browser cache disabled)
app.get('/dashboard/client', (req, res) => {
    res.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    res.render('client/dashboard');
});

app.get('/dashboard/freelancer', (req, res) => {
    res.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    res.render('freelancer/dashboard');
});

// Live Project Details route (SQL Server)
app.get('/projects/:id', async (req, res) => {
    try {
        const projectId = parseInt(req.params.id, 10);
        if (isNaN(projectId)) {
            return res.status(404).send('Project not found.');
        }

        const dbProject = await getProjectById(projectId);
        if (!dbProject) {
            return res.status(404).send('Project not found.');
        }

        let durationDays = 'Flexible';
        if (dbProject.Deadline) {
            const diffMs = new Date(dbProject.Deadline) - new Date();
            const days = Math.max(1, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
            durationDays = `${days} days`;
        }

        const project = {
            id: dbProject.ProjectID,
            title: dbProject.Title,
            category: dbProject.ServiceName || 'AI Project',
            description: dbProject.Description || 'No description provided.',
            overview: dbProject.Description || 'No overview provided.',
            budget: dbProject.Budget || 0,
            duration: durationDays,
            status: dbProject.Status || 'Open',
            clientName: dbProject.ClientName || 'NeuralHire Client',
            requirements: [
                'Deliver clean, well-documented implementation',
                'Communicate progress milestones with the client',
                'Ensure solution meets the agreed project scope'
            ],
            skills: [dbProject.ServiceName || 'AI Development', 'Problem Solving'],
            deliverables: [
                'Complete source code and deployment instructions',
                'Testing and verification report'
            ]
        };

        res.render('projects/details', { project });
    } catch (err) {
        console.error('Error loading project details:', err);
        res.status(500).send('Failed to load project details.');
    }
});

// Frontend & UI preview routes
if (
    process.env.ENABLE_UI_PREVIEWS === 'true' &&
    process.env.NODE_ENV !== 'production'
) {
    app.get('/client/profile', (req, res) => {
        res.render('profile/index', {
            profileRole: 'client'
        });
    });

    app.get('/client/projects/new', (req, res) => {
        res.render('client/post-project');
    });

    app.get('/freelancer/profile', (req, res) => {
        res.render('profile/index', {
            profileRole: 'freelancer'
        });
    });

    app.get('/projects', (req, res) => {
        res.render('projects/index', {
            projects: projects,
            selectedProjectId: String(req.query.project || '')
        });
    });

  

    app.get('/services', (req, res) => {
        res.render('services/index');
    });

    app.get('/about', (req, res) => {
        res.render('about/index');
    });
}

 app.get('/management',
    requireAuth,
    requireRole('client', 'freelancer', 'admin', 'administrator', 'manager'),
    (req, res) => {
        res.render('management/index');
    }
);



// API routes
// Project delivery API

const deliveryRoutes = require('./modules/assignments/delivery.routes');

app.use('/api/assignments', deliveryRoutes);

const progressRoutes =require('./modules/assignments/progress.routes');
app.use('/api/assignments', progressRoutes);

const skillsRoutes = require('./modules/skills/skills.routes');
app.use('/api/skills', skillsRoutes);

const servicesRoutes = require('./modules/services/services.routes');
app.use('/api/services', servicesRoutes);

const authRoutes = require('./modules/auth/auth.routes');
app.use('/api/auth', authRoutes);

const projectsRoutes = require('./modules/projects/projects.routes');
app.use('/api/projects', projectsRoutes);

const proposalsRoutes = require('./modules/proposals/proposals.routes');
app.use('/api/proposals', proposalsRoutes);


//assignments proposal route
const assignmentsRoutes = require('./modules/assignments/assignments.routes');
app.use('/api/assignments', assignmentsRoutes);

//review path
const reviewsRoutes = require('./modules/reviews/reviews.routes');
app.use('/api/reviews', reviewsRoutes);

//comp path
const complaintsRoutes = require('./modules/complaints/complaints.routes');
app.use('/api/complaints', complaintsRoutes);

//admin routh
const adminRoutes = require('./modules/admin/admin.routes');
app.use('/api/admin', adminRoutes);

// Payments API
const paymentsRoutes =require('./modules/payments/payments.routes');
app.use('/api/payments', paymentsRoutes);

module.exports = app;