
/* ========================================
   NEURALHIRE - CLIENT PROJECT SYNCHRONIZATION
======================================== */

(function () {

    const table = document.querySelector(
        '[data-nh-client-projects]'
    );

    const totalProjects = document.querySelector(
        '[data-nh-total-projects]'
    );


    /* Check Required Dashboard Elements */

    if (!table || !totalProjects || !table.tBodies.length) {

        console.warn(
            'NeuralHire: Client project dashboard elements are missing.'
        );

        return;

    }


    const tableBody = table.tBodies[0];


    /* Preview Project Storage Key */

    const storageKey =
        'neuralhire-preview-projects';


    /* Preserve Original Project Count */

    const originalCount = Number(

        totalProjects.textContent
            .trim()
            .replace(/,/g, '')

    );

    if (!Number.isFinite(originalCount)) {

        console.warn(
            'NeuralHire: Invalid original project count.'
        );

        return;

    }

    /* Additional Project Statistics */

    const activeProjects = document.querySelector(
        '[data-nh-active-projects]'
    );

    const completedProjects = document.querySelector(
        '[data-nh-completed-projects]'
    );

    const originalActive = activeProjects

        ? Number(activeProjects.textContent.trim())

        : 0;

    const originalCompleted = completedProjects

        ? Number(completedProjects.textContent.trim())

        : 0;    

    /* Load Created Preview Projects */

    function loadClientProjects() {

        try {

            const storedProjects =
                sessionStorage.getItem(storageKey);

            if (!storedProjects) {
                return [];
            }

            const projects =
                JSON.parse(storedProjects);

            if (!Array.isArray(projects)) {
                return [];
            }


            /* Keep Valid Client Preview Records */

            const validProjects = projects.filter(

                function (project) {

                    return (

                        project &&

                        project.isPreview === true &&

                        project.clientId === 'preview-client' &&

                        typeof project.id === 'string' &&

                        typeof project.title === 'string' &&

                        typeof project.category === 'string' &&

                        Number.isFinite(project.budget) &&

                        project.budget > 0

                    );

                }

            );


            /* Prevent Duplicate Project Records */

            const uniqueProjects = new Map();

            validProjects.forEach(function (project) {

                if (!uniqueProjects.has(project.id)) {

                    uniqueProjects.set(
                        project.id,
                        project
                    );

                }

            });

            return Array.from(uniqueProjects.values());

        } catch (error) {

            console.warn(
                'NeuralHire: Unable to load preview projects.',
                error
            );

            return [];

        }

    }


    /* Format Project Budget */

    function formatCurrency(amount) {

        return new Intl.NumberFormat('en-US', {

            style: 'currency',

            currency: 'USD',

            minimumFractionDigits: 0,

            maximumFractionDigits: 2

        }).format(amount);

    }


    /* Create A Project Table Row */

    function createProjectRow(project) {

        const row = document.createElement('tr');

        row.dataset.nhCreatedProject = project.id;

        row.className = 'nh-new-project-row';


        /* Project Title */

        const titleCell =
            document.createElement('td');

        titleCell.className =
            'nh-new-project-title';

        titleCell.textContent =
            project.title;


        /* Project Category */

        const categoryCell =
            document.createElement('td');

        categoryCell.textContent =
            project.category;


        /* Project Budget */

        const budgetCell =
            document.createElement('td');

        budgetCell.textContent =
            formatCurrency(project.budget);


        /* Project Status */

        const statusCell =
            document.createElement('td');

        const statusBadge =
            document.createElement('span');

        statusBadge.className =
            'nh-new-project-status';

        statusBadge.textContent =
            project.status || 'Open';

        statusBadge.dataset.projectState =
            (project.status || 'Open').toLowerCase();

        statusCell.appendChild(statusBadge);


        /* Add All Columns To Row */

        row.append(

            titleCell,

            categoryCell,

            budgetCell,

            statusCell

        );

        return row;

    }


    /* Display All Created Projects */

    function displayClientProjects() {

        const projects =
            loadClientProjects();


        /* Remove Previously Generated Rows Only */

        tableBody.querySelectorAll(
            '[data-nh-created-project]'
        ).forEach(function (row) {

            row.remove();

        });


        /* Sort Newest Projects First */

        projects.sort(function (a, b) {

            return String(b.createdAt || '')
                .localeCompare(
                    String(a.createdAt || '')
                );

        });


        /* Build New Project Rows */

        const fragment =
            document.createDocumentFragment();

        projects.forEach(function (project) {

            fragment.appendChild(
                createProjectRow(project)
            );

        });


        /* Insert Above Existing Sample Projects */

        tableBody.prepend(fragment);


        /* Update Total Projects Statistic */

        totalProjects.textContent =

            originalCount + projects.length;

        /* Update Active Projects */

        if (
            activeProjects &&
            Number.isFinite(originalActive)
        ) {

            activeProjects.textContent =

                originalActive +

                projects.filter(
                    project => project.status === 'Awarded'
                ).length;

        }


        /* Update Completed Projects */

        if (
            completedProjects &&
            Number.isFinite(originalCompleted)
        ) {

            completedProjects.textContent =

                originalCompleted +

                projects.filter(
                    project => project.status === 'Completed'
                ).length;

        }            

    }

    /* Update After Proposal Decisions */

    window.addEventListener(

        'neuralhire:preview-projects-changed',

        displayClientProjects

    );

    /* Initial Dashboard Display */

    displayClientProjects();


    /* Update When Returning Using Browser Back */

    window.addEventListener(

        'pageshow',

        displayClientProjects

    );

})();
