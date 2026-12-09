
/* ========================================
   NEURALHIRE - PROJECT CREATION PREVIEW
======================================== */

(function () {

    const form = document.getElementById(
        'postProjectForm'
    );

    const deadlineInput = document.getElementById(
        'projectDeadline'
    );

    const message = document.getElementById(
        'postProjectMessage'
    );

    const successPanel = document.getElementById(
        'projectCreationSuccess'
    );

    const publishButton = document.getElementById(
        'publishProjectBtn'
    );

    const createAnotherButton =
        document.getElementById(
            'createAnotherProjectBtn'
        );

    if (
        !form ||
        !deadlineInput ||
        !message ||
        !successPanel ||
        !publishButton ||
        !createAnotherButton
    ) {

        console.warn(
            'NeuralHire: Project creation elements are missing.'
        );

        return;

    }


    /* Preview Storage Configuration */

    const storageKey =
        'neuralhire-preview-projects';

    const allowedCategories = [

        'Machine Learning',

        'Generative AI',

        'Computer Vision',

        'Natural Language Processing',

        'Data Analytics',

        'AI Automation'

    ];

    let projectCreated = false;


    /* Get Current Local Date */

    function getToday() {

        const now = new Date();

        return new Date(

            now.getTime() -
            now.getTimezoneOffset() * 60000

        ).toISOString().slice(0, 10);

    }


    /* Prevent Past Deadlines */

    deadlineInput.min = getToday();


    /* Load Existing Preview Projects */

    function loadProjects() {

        const savedProjects =
            sessionStorage.getItem(storageKey);

        if (!savedProjects) {
            return [];
        }

        const projects = JSON.parse(savedProjects);

        if (!Array.isArray(projects)) {

            throw new Error(
                'Invalid preview project storage.'
            );

        }

        return projects;

    }


    /* Format Currency */

    function formatCurrency(amount) {

        return new Intl.NumberFormat('en-US', {

            style: 'currency',

            currency: 'USD'

        }).format(amount);

    }


    /* Format Deadline */

    function formatDeadline(date) {

        return new Date(

            date + 'T00:00:00'

        ).toLocaleDateString('en-GB', {

            day: 'numeric',

            month: 'long',

            year: 'numeric'

        });

    }


    /* Display Validation Message */

    function showError(text) {

        message.textContent = text;

        message.classList.add('is-error');

        message.hidden = false;

    }


    /* Display Created Project Details */

    function displayCreatedProject(project) {

        document.getElementById(
            'createdProjectId'
        ).textContent = project.id;

        document.getElementById(
            'createdProjectTitle'
        ).textContent = project.title;

        document.getElementById(
            'createdProjectCategory'
        ).textContent = project.category;

        document.getElementById(
            'createdProjectBudget'
        ).textContent =
            formatCurrency(project.budget);

        document.getElementById(
            'createdProjectDeadline'
        ).textContent =
            formatDeadline(project.deadline);


        /* Hide Form And Show Success Panel */

        form.hidden = true;

        successPanel.hidden = false;

        successPanel.scrollIntoView({

            behavior: 'auto',

            block: 'start'

        });

        createAnotherButton.focus({
            preventScroll: true
        });

    }


    /* Hide Old Errors When Editing */

    form.addEventListener(
        'input',

        function () {

            message.hidden = true;

        }
    );


    /* Create New Project */

    form.addEventListener(

        'submit',

        function (event) {

            event.preventDefault();


            /* Prevent Duplicate Submission */

            if (projectCreated) {
                return;
            }


            /* HTML Form Validation */

            deadlineInput.min = getToday();

            if (!form.reportValidity()) {
                return;
            }


            /* Read Form Values */

            const values = Object.fromEntries(

                new FormData(form).entries()

            );

            const title =
                values.title.trim();

            const category =
                values.category;

            const description =
                values.description.trim();

            const requirements =
                values.requirements.trim();

            const budget =
                Number(values.budget);

            const deadline =
                values.deadline;

            const documentLink =
                values.documentLink.trim();


            /* Convert Skills Into An Array */

            const skills = [

                ...new Set(

                    values.skills
                        .split(',')
                        .map(skill => skill.trim())
                        .filter(Boolean)

                )

            ];


            /* Validate Project Title */

            if (

                title.length < 5 ||

                title.length > 150

            ) {

                showError(

                    'Project title must contain between 5 and 150 characters.'

                );

                return;

            }


            /* Validate Category */

            if (
                !allowedCategories.includes(category)
            ) {

                showError(

                    'Please select a valid AI service category.'

                );

                return;

            }


            /* Validate Description */

            if (

                description.length < 20 ||

                description.length > 3000

            ) {

                showError(

                    'Project description must contain between 20 and 3000 characters.'

                );

                return;

            }


            /* Validate Requirements */

            if (

                requirements.length < 10 ||

                requirements.length > 3000

            ) {

                showError(

                    'Project requirements must contain between 10 and 3000 characters.'

                );

                return;

            }


            /* Validate Skills */

            if (skills.length === 0) {

                showError(

                    'Please enter at least one required AI skill.'

                );

                return;

            }


            /* Validate Budget */

            if (

                !Number.isFinite(budget) ||

                budget <= 0 ||

                !Number.isSafeInteger(
                    Math.round(budget * 100)
                )

            ) {

                showError(

                    'Please enter a valid project budget greater than zero.'

                );

                return;

            }


            /* Validate Deadline */

            if (

                !deadline ||

                deadline < getToday()

            ) {

                showError(

                    'The project deadline cannot be earlier than today.'

                );

                return;

            }


            /* Validate Optional Document Link */

            if (documentLink) {

                try {

                    const url =
                        new URL(documentLink);

                    if (url.protocol !== 'https:') {

                        throw new Error(
                            'Invalid document link'
                        );

                    }

                } catch (error) {

                    showError(

                        'Please enter a valid HTTPS supporting document link.'

                    );

                    return;

                }

            }


            /* Create Project Record */

            const project = {

                id: 'NH-' + crypto.randomUUID(),

                title: title,

                category: category,

                description: description,

                requirements: requirements,

                skills: skills,

                budget:
                    Math.round(budget * 100) / 100,

                currency: 'USD',

                deadline: deadline,

                documentLink: documentLink,

                status: 'Open',

                createdAt:
                    new Date().toISOString(),

                clientId: 'preview-client',

                proposalCount: 0,

                isPreview: true

            };


            /* Save Project To Browser Storage */

            publishButton.disabled = true;

            try {

                const projects = loadProjects();

                projects.unshift(project);

                sessionStorage.setItem(

                    storageKey,

                    JSON.stringify(projects)

                );

            } catch (error) {

                publishButton.disabled = false;

                showError(

                    'Unable to save the preview project. Your browser storage may be unavailable.'

                );

                console.error(error);

                return;

            }


            /* Mark Submission Successful */

            projectCreated = true;

            message.hidden = true;

            displayCreatedProject(project);

        }

    );


    /* Create Another Project */

    createAnotherButton.addEventListener(

        'click',

        function () {

            projectCreated = false;

            form.reset();

            deadlineInput.min = getToday();

            successPanel.hidden = true;

            message.hidden = true;

            form.hidden = false;

            publishButton.disabled = false;

            document.getElementById(
                'projectTitle'
            ).focus();

        }

    );

})();
