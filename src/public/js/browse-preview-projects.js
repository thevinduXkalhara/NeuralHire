
/* ========================================
   NEURALHIRE - BROWSE PREVIEW PROJECTS
======================================== */

(function () {

    const section = document.getElementById(
        'newlyPublishedProjects'
    );

    const grid = document.getElementById(
        'publishedProjectsGrid'
    );

    const count = document.getElementById(
        'publishedProjectsCount'
    );

    if (!section || !grid || !count) {
        return;
    }


    /* Existing Preview Storage Key */

    const storageKey =
        'neuralhire-preview-projects';


    /* Load Published Projects */

    function loadPublishedProjects() {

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


            /* Validate Project Records */

            const validProjects = projects.filter(

                function (project) {

                    return (

                        project &&

                        project.isPreview === true &&

                        typeof project.id === 'string' &&

                        typeof project.title === 'string' &&

                        typeof project.category === 'string' &&

                        typeof project.description === 'string' &&

                        Number.isFinite(project.budget) &&

                        project.budget > 0 &&

                        (
                            project.status === 'Open' ||

                            (
                                ['Awarded', 'Completed'].includes(project.status) &&

                                Array.isArray(project.proposals) &&

                                project.proposals.some(
                                    proposal =>
                                        proposal.freelancerId === 'preview-freelancer'
                                )
                            )
                        )

                    );

                }

            );


            /* Prevent Duplicate Cards */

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
                'NeuralHire: Unable to load published preview projects.',
                error
            );

            return [];

        }

    }


    /* Format Currency */

    function formatCurrency(amount) {

        return new Intl.NumberFormat('en-US', {

            style: 'currency',

            currency: 'USD'

        }).format(amount);

    }


    /* Format Project Deadline */

    function formatDeadline(date) {

        if (
            typeof date !== 'string' ||
            !/^\d{4}-\d{2}-\d{2}$/.test(date)
        ) {
            return 'Not specified';
        }

        const parsedDate =
            new Date(date + 'T00:00:00');

        if (Number.isNaN(parsedDate.getTime())) {
            return 'Not specified';
        }

        return parsedDate.toLocaleDateString(

            'en-GB',

            {

                day: 'numeric',

                month: 'long',

                year: 'numeric'

            }

        );

    }


    /* Create HTML Elements Safely */

    function createElement(tag, className, text) {

        const element =
            document.createElement(tag);

        if (className) {
            element.className = className;
        }

        if (text !== undefined) {
            element.textContent = text;
        }

        return element;

    }


    /* Create Budget And Deadline Fields */

    function createInformation(label, value) {

        const item = createElement(
            'div',
            'nh-published-info-item'
        );

        item.append(

            createElement('small', '', label),

            createElement('strong', '', value)

        );

        return item;

    }


    /* Create Published Project Card */

    function createProjectCard(project) {

        const card = createElement(
            'article',
            'nh-published-card'
        );

        card.dataset.previewProjectId =
            project.id;


        /* Category And Status */

        const header = createElement(
            'div',
            'nh-published-card-header'
        );

        const category = createElement(

            'span',

            'nh-published-category',

            project.category

        );

        const status = createElement(
            'span',
            'nh-published-status',
            project.status
        );

        header.append(category, status);


        /* Project Title */

        const title = createElement(

            'h3',

            'nh-published-title',

            project.title

        );


        /* Project Description */

        const description = createElement(

            'p',

            'nh-published-card-description',

            project.description

        );


        /* Required AI Skills */

        const skillsContainer = createElement(

            'div',

            'nh-published-skills'

        );

        if (Array.isArray(project.skills)) {

            project.skills.forEach(function (skill) {

                if (
                    typeof skill === 'string' &&
                    skill.trim()
                ) {

                    skillsContainer.appendChild(

                        createElement(

                            'span',

                            'nh-published-skill',

                            skill

                        )

                    );

                }

            });

        }


        /* Budget And Deadline */

        const information = createElement(

            'div',

            'nh-published-information'

        );

        information.append(

            createInformation(

                'Project Budget',

                formatCurrency(project.budget)

            ),

            createInformation(

                'Deadline',

                formatDeadline(project.deadline)

            )

        );


        /* Expandable Project Details */

        const details = createElement(

            'details',

            'nh-published-details'

        );

        const summary = createElement(

            'summary',

            'nh-published-details-button',

            'View Project Details'

        );

        const detailsContent = createElement(

            'div',

            'nh-published-details-content'

        );


        /* Project Requirements */

        detailsContent.append(

            createElement(

                'h4',

                '',

                'Project Requirements'

            ),

            createElement(

                'p',

                '',

                typeof project.requirements === 'string'
                    ? project.requirements
                    : 'No requirements provided.'

            ),

            createElement(

                'p',

                'nh-published-meta',

                'Posted by: Preview Client'

            ),

            createElement(

                'p',

                'nh-published-meta nh-published-proposal-count',

                'Proposals received: ' +

                (
                    Number.isInteger(project.proposalCount)
                        ? project.proposalCount
                        : 0
                )

            )

        );


        /* Optional Supporting Document */

        if (project.documentLink) {

            try {

                const url =
                    new URL(project.documentLink);

                if (url.protocol === 'https:') {

                    const documentLink =
                        createElement(

                            'a',

                            'nh-published-document',

                            'View Supporting Document'

                        );

                    documentLink.href = url.href;

                    documentLink.target = '_blank';

                    documentLink.rel =
                        'noopener noreferrer';

                    detailsContent.appendChild(
                        documentLink
                    );

                }

            } catch (error) {

                /* Ignore Invalid Document Links */

            }

        }


        /* Freelancer Proposal Submission */

        window.NeuralHirePreviewProposals.mountForm(
            project,
            detailsContent
        );


        details.append(
            summary,
            detailsContent
        );


        /* Change Expandable Button Text */

        details.addEventListener(

            'toggle',

            function () {

                summary.textContent = details.open

                    ? 'Hide Project Details'

                    : 'View Project Details';

            }

        );


        /* Assemble Complete Project Card */

        card.append(

            header,

            title,

            description,

            skillsContainer,

            information,

            details

        );

        return card;

    }


    /* Display All Published Projects */

    function displayPublishedProjects() {

        const projects =
            loadPublishedProjects();


        /* Sort Newest Projects First */

        projects.sort(function (a, b) {

            return String(b.createdAt || '')

                .localeCompare(

                    String(a.createdAt || '')

                );

        });


        /* Clear Previously Generated Cards */

        grid.replaceChildren();


        /* Hide Section If No Projects Exist */

        section.hidden =
            projects.length === 0;

        count.textContent =

            projects.length +

            (
                projects.length === 1
                    ? ' project'
                    : ' projects'
            );


        /* Generate Project Cards */

        const fragment =
            document.createDocumentFragment();

        projects.forEach(function (project) {

            fragment.appendChild(

                createProjectCard(project)

            );

        });

        grid.appendChild(fragment);

    }


    /* Initial Page Display */

    displayPublishedProjects();


    /* Reload When Returning Using Browser Back */

    window.addEventListener(

        'pageshow',

        displayPublishedProjects

    );

})();
