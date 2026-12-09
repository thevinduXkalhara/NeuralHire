
/* ========================================
   NEURALHIRE - PREVIEW PROPOSAL MANAGEMENT
======================================== */

(function () {

    const storageKey = 'neuralhire-preview-projects';
    const freelancerId = 'preview-freelancer';
    const clientId = 'preview-client';


    /* Load Preview Projects */

    function loadProjects() {

        const projects = JSON.parse(
            sessionStorage.getItem(storageKey) || '[]'
        );

        if (!Array.isArray(projects)) {
            throw new Error('Invalid project storage.');
        }

        return projects;

    }


    /* Save Preview Projects */

    function saveProjects(projects) {

        sessionStorage.setItem(
            storageKey,
            JSON.stringify(projects)
        );

    }


    /* Read Project Proposals */

    function getProposals(project) {

        return Array.isArray(project.proposals)
            ? project.proposals
            : [];

    }


    /* Create HTML Elements Safely */

    function element(tag, className, text) {

        const node = document.createElement(tag);

        if (className) {
            node.className = className;
        }

        if (text !== undefined) {
            node.textContent = text;
        }

        return node;

    }


    /* Format Currency */

    function currency(amount) {

        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        }).format(amount);

    }


    /* Display Feedback */

    function showMessage(node, text, type) {

        node.textContent = text;

        node.dataset.messageType = type;

        node.hidden = false;

    }


    /* Create Proposal Status Badge */

    function createStatusBadge(status) {

        const badge = element(
            'span',
            'nh-proposal-status',
            status
        );

        badge.dataset.proposalStatus =
            status.toLowerCase();

        return badge;

    }


    /* ========================================
       FREELANCER PROPOSAL SUBMISSION
    ======================================== */

    function mountForm(project, parent) {

        const container = element(
            'div',
            'nh-preview-proposal-form'
        );

        parent.appendChild(container);


        function renderProposal(currentProject) {

            container.replaceChildren();

            const existingProposal =
                getProposals(currentProject).find(

                    proposal =>
                        proposal.freelancerId === freelancerId

                );

            container.appendChild(
                element('h4', '', 'Your Proposal')
            );


            /* Display Previously Submitted Proposal */

            if (existingProposal) {

                container.append(

                    createStatusBadge(
                        existingProposal.status
                    ),

                    element(
                        'p',
                        '',
                        'Proposed budget: ' +
                        currency(existingProposal.bid)
                    ),

                    element(
                        'p',
                        '',
                        'Delivery duration: ' +
                        existingProposal.deliveryDays +
                        ' days'
                    ),

                    element(
                        'p',
                        '',
                        existingProposal.coverLetter
                    )

                );

                return;

            }


            /* Prevent Proposals For Awarded Projects */

            if (currentProject.status !== 'Open') {

                container.appendChild(
                    element(
                        'p',
                        '',
                        'This project is no longer accepting proposals.'
                    )
                );

                return;

            }


            /* Create Submission Form */

            const form = document.createElement('form');

            form.className = 'nh-proposal-fields';

            /*
             * The following markup is static.
             * User-entered values are rendered
             * separately using textContent.
             */

            form.innerHTML = `
                <label>
                    Proposed Budget (USD) *

                    <input type="number"
                           name="bid"
                           min="0.01"
                           step="0.01"
                           required>
                </label>

                <label>
                    Estimated Delivery Days *

                    <input type="number"
                           name="deliveryDays"
                           min="1"
                           max="3650"
                           step="1"
                           required>
                </label>

                <label>
                    Cover Letter *

                    <textarea name="coverLetter"
                              rows="5"
                              minlength="20"
                              maxlength="3000"
                              placeholder="Explain why you are suitable for this project..."
                              required></textarea>
                </label>

                <label>
                    Supporting Document Link (Optional)

                    <input type="url"
                           name="documentLink"
                           maxlength="1000"
                           placeholder="https://example.com/...">
                </label>

                <button type="submit"
                        class="nh-proposal-btn">

                    Submit Proposal (Preview)

                </button>
            `;


            const message = element(
                'p',
                'nh-proposal-message'
            );

            message.setAttribute('role', 'status');
            message.hidden = true;

            container.append(form, message);


            /* Submit Freelancer Proposal */

            form.addEventListener(
                'submit',
                function (event) {

                    event.preventDefault();

                    if (!form.reportValidity()) {
                        return;
                    }

                    const values = Object.fromEntries(
                        new FormData(form).entries()
                    );

                    const bid = Number(values.bid);

                    const deliveryDays =
                        Number(values.deliveryDays);

                    const coverLetter =
                        values.coverLetter.trim();

                    const documentLink =
                        values.documentLink.trim();


                    /* Validate Proposal */

                    if (
                        !Number.isFinite(bid) ||
                        bid <= 0 ||
                        !Number.isSafeInteger(
                            Math.round(bid * 100)
                        )
                    ) {

                        showMessage(
                            message,
                            'Enter a valid proposed budget.',
                            'error'
                        );

                        return;

                    }

                    if (
                        !Number.isInteger(deliveryDays) ||
                        deliveryDays < 1 ||
                        deliveryDays > 3650 ||
                        coverLetter.length < 20 ||
                        coverLetter.length > 3000
                    ) {

                        showMessage(
                            message,
                            'Enter valid delivery days and a cover letter containing at least 20 characters.',
                            'error'
                        );

                        return;

                    }


                    /* Validate Optional Document */

                    if (documentLink) {

                        try {

                            const url = new URL(documentLink);

                            if (url.protocol !== 'https:') {
                                throw new Error('Invalid link');
                            }

                        } catch (error) {

                            showMessage(
                                message,
                                'Enter a valid HTTPS document link.',
                                'error'
                            );

                            return;

                        }

                    }


                    /* Load Latest Project Record */

                    try {

                        const projects = loadProjects();

                        const target = projects.find(
                            item => item &&
                                item.id === project.id &&
                                item.isPreview === true
                        );

                        if (
                            !target ||
                            target.status !== 'Open'
                        ) {

                            showMessage(
                                message,
                                'This project is no longer accepting proposals.',
                                'error'
                            );

                            return;

                        }

                        const proposals = getProposals(target);


                        /* Prevent Duplicate Submissions */

                        if (proposals.some(
                            item =>
                                item.freelancerId === freelancerId
                        )) {

                            showMessage(
                                message,
                                'You have already submitted a proposal.',
                                'error'
                            );

                            return;

                        }


                        /* Create Proposal Record */

                        const proposal = {

                            id: 'PROP-' + crypto.randomUUID(),

                            projectId: target.id,

                            freelancerId: freelancerId,

                            freelancerName: 'Preview Freelancer',

                            bid: Math.round(bid * 100) / 100,

                            deliveryDays: deliveryDays,

                            coverLetter: coverLetter,

                            documentLink: documentLink,

                            status: 'Pending',

                            submittedAt: new Date().toISOString()

                        };


                        target.proposals = [
                            ...proposals,
                            proposal
                        ];

                        target.proposalCount =
                            target.proposals.length;


                        /* Save Project And Proposal Together */

                        saveProjects(projects);


                        /* Update Proposal Count */

                        const count = parent.querySelector(
                            '.nh-published-proposal-count'
                        );

                        if (count) {

                            count.textContent =
                                'Proposals received: ' +
                                target.proposalCount;

                        }


                        /* Display Submitted Proposal */

                        renderProposal(target);

                        const success = element(
                            'p',
                            'nh-proposal-message'
                        );

                        success.setAttribute(
                            'role',
                            'status'
                        );

                        container.appendChild(success);

                        showMessage(
                            success,
                            'Proposal submitted successfully in this preview.',
                            'success'
                        );

                    } catch (error) {

                        showMessage(
                            message,
                            'Unable to save the preview proposal.',
                            'error'
                        );

                        console.error(error);

                    }

                }
            );

        }

        renderProposal(project);

    }


    /* ========================================
       CLIENT PROPOSAL MANAGEMENT
    ======================================== */

    function initializeClientProposals() {

        const list = document.getElementById(
            'clientPreviewProposals'
        );

        const message = document.getElementById(
            'clientProposalMessage'
        );

        const pendingCount = document.querySelector(
            '[data-nh-pending-proposals]'
        );

        if (!list || !message) {
            return;
        }

        const originalPending = pendingCount
            ? Number(pendingCount.textContent.trim())
            : 0;


        /* Accept Or Reject Proposal */

        function decideProposal(projectId, proposalId, decision) {

            if (
                decision !== 'Accepted' &&
                decision !== 'Rejected'
            ) {
                return;
            }

            try {

                const projects = loadProjects();

                const project = projects.find(
                    item => item &&
                        item.id === projectId &&
                        item.clientId === clientId &&
                        item.isPreview === true
                );

                if (!project || project.status !== 'Open') {

                    showMessage(
                        message,
                        'This project is no longer open.',
                        'error'
                    );

                    return;

                }

                const proposals = getProposals(project);

                const proposal = proposals.find(
                    item => item.id === proposalId
                );

                if (!proposal || proposal.status !== 'Pending') {

                    showMessage(
                        message,
                        'This proposal has already been reviewed.',
                        'error'
                    );

                    return;

                }

                proposal.status = decision;

                proposal.decidedAt =
                    new Date().toISOString();


                /* Award Project When Accepted */

                if (decision === 'Accepted') {

                    project.status = 'Awarded';

                    project.acceptedProposalId =
                        proposal.id;

                    /* Create Project Assignment */

                    const assignment =
                        window.NeuralHirePreviewAssignments
                            .ensureAssignment(project);

                    if (!assignment) {

                        throw new Error(
                            'Unable to create project assignment.'
                        );

                    }

                    /* Reject Other Pending Proposals */

                    proposals.forEach(function (item) {

                        if (
                            item.id !== proposal.id &&
                            item.status === 'Pending'
                        ) {

                            item.status = 'Rejected';

                            item.decidedAt =
                                new Date().toISOString();

                        }

                    });

                }

                project.proposals = proposals;

                saveProjects(projects);

                renderClientProposals();

                window.dispatchEvent(
                    new Event(
                        'neuralhire:preview-projects-changed'
                    )
                );

                showMessage(
                    message,
                    decision === 'Accepted'
                        ? 'Proposal accepted. The project is now awarded and ready for assignment creation.'
                        : 'Proposal rejected. The project remains open.',
                    'success'
                );

            } catch (error) {

                showMessage(
                    message,
                    'Unable to update the preview proposal.',
                    'error'
                );

                console.error(error);

            }

        }


        /* Create Received Proposal Card */

        function createProposalCard(project, proposal) {

            const card = element(
                'article',
                'nh-client-proposal-card'
            );

            const header = element(
                'div',
                'nh-client-proposal-header'
            );

            header.append(

                element('h3', '', project.title),

                createStatusBadge(proposal.status)

            );

            card.append(

                header,

                element(
                    'p',
                    'nh-proposal-meta',
                    'Freelancer: ' + proposal.freelancerName
                ),

                element(
                    'p',
                    '',
                    'Proposed Budget: ' + currency(proposal.bid)
                ),

                element(
                    'p',
                    '',
                    'Delivery Duration: ' +
                    proposal.deliveryDays + ' days'
                ),

                element('h4', '', 'Cover Letter'),

                element('p', '', proposal.coverLetter)

            );


            /* Supporting Document */

            if (proposal.documentLink) {

                try {

                    const url = new URL(proposal.documentLink);

                    if (url.protocol === 'https:') {

                        const link = element(
                            'a',
                            'nh-proposal-document',
                            'View Supporting Document'
                        );

                        link.href = url.href;
                        link.target = '_blank';
                        link.rel = 'noopener noreferrer';

                        card.appendChild(link);

                    }

                } catch (error) {
                    /* Ignore invalid links */
                }

            }


            /* Accept And Reject Buttons */

            if (
                proposal.status === 'Pending' &&
                project.status === 'Open'
            ) {

                const actions = element(
                    'div',
                    'nh-client-proposal-actions'
                );

                const reject = element(
                    'button',
                    'nh-proposal-btn nh-proposal-reject',
                    'Reject Proposal'
                );

                const accept = element(
                    'button',
                    'nh-proposal-btn',
                    'Accept Proposal'
                );

                reject.type = 'button';
                accept.type = 'button';

                reject.addEventListener('click', function () {

                    decideProposal(
                        project.id,
                        proposal.id,
                        'Rejected'
                    );

                });

                accept.addEventListener('click', function () {

                    decideProposal(
                        project.id,
                        proposal.id,
                        'Accepted'
                    );

                });

                actions.append(reject, accept);

                card.appendChild(actions);

            }

            /* View Accepted Assignment */

            if (proposal.status === 'Accepted') {

                const assignmentLink = element(

                    'a',

                    'nh-proposal-document',

                    'View Project Assignment'

                );

                assignmentLink.href =
                    '/management?role=client#newProjectAssignments';

                card.appendChild(assignmentLink);

            }            

            return card;

        }


        /* Display Client Proposals */

        function renderClientProposals() {

            list.replaceChildren();

            try {

                const projects = loadProjects().filter(
                    project => project &&
                        project.isPreview === true &&
                        project.clientId === clientId
                );

                let pending = 0;
                let total = 0;

                projects.forEach(function (project) {

                    getProposals(project).forEach(
                        function (proposal) {

                            total++;

                            if (proposal.status === 'Pending') {
                                pending++;
                            }

                            list.appendChild(
                                createProposalCard(
                                    project,
                                    proposal
                                )
                            );

                        }
                    );

                });

                if (total === 0) {

                    list.appendChild(
                        element(
                            'p',
                            'nh-proposal-meta',
                            'No new preview proposals received yet.'
                        )
                    );

                }

                if (
                    pendingCount &&
                    Number.isFinite(originalPending)
                ) {

                    pendingCount.textContent =
                        originalPending + pending;

                }

            } catch (error) {

                showMessage(
                    message,
                    'Unable to load preview proposals.',
                    'error'
                );

            }

        }

        renderClientProposals();

        window.addEventListener(
            'pageshow',
            renderClientProposals
        );

    }


    /* Export Proposal Form Function */

    window.NeuralHirePreviewProposals = {
        mountForm: mountForm
    };


    /* Initialize Client Dashboard If Present */

    initializeClientProposals();

})();
