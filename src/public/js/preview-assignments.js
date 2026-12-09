
/* ========================================
   NEURALHIRE - PREVIEW ASSIGNMENTS
======================================== */

(function () {

    const storageKey =
        'neuralhire-preview-projects';


    /* Create Assignment From Accepted Proposal */

    function ensureAssignment(project) {

        if (
            !project ||
            project.isPreview !== true ||
            project.clientId !== 'preview-client' ||
            !['Awarded', 'Completed'].includes(project.status) ||
            !Array.isArray(project.proposals)
        ) {
            return null;
        }

        const proposal = project.proposals.find(

            item => item &&
                item.id === project.acceptedProposalId &&
                item.status === 'Accepted'

        );

        if (!proposal) {
            return null;
        }


        /* Prevent Duplicate Assignments */

        if (project.assignment) {

            return project.assignment.proposalId === proposal.id
                ? project.assignment
                : null;

        }

        if (
            !Number.isFinite(proposal.bid) ||
            proposal.bid <= 0 ||
            !Number.isInteger(proposal.deliveryDays) ||
            proposal.deliveryDays < 1
        ) {
            return null;
        }

        if (project.status !== 'Awarded') {

            return null;

        }        

        /* Create New Assignment Record */

        project.assignment = {

            id: 'ASG-' + proposal.id,

            projectId: project.id,

            projectTitle: project.title,

            proposalId: proposal.id,

            clientId: project.clientId,

            clientName: 'Preview Client',

            freelancerId: proposal.freelancerId,

            freelancerName: proposal.freelancerName,

            agreedPrice: proposal.bid,

            currency: 'USD',

            deliveryDays: proposal.deliveryDays,

            assignedAt:
                proposal.decidedAt ||
                new Date().toISOString(),

            progress: 0,

            status: 'In Progress',

            isPreview: true

        };

        return project.assignment;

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

    function formatCurrency(amount) {

        return new Intl.NumberFormat('en-US', {

            style: 'currency',

            currency: 'USD'

        }).format(amount);

    }


    /* Create Assignment Information */

    function createInformation(label, value) {

        const item = element(
            'div',
            'nh-preview-assignment-info'
        );

        item.append(

            element('small', '', label),

            element('strong', '', value)

        );

        return item;

    }


    /* ========================================
    ASSIGNMENT PROGRESS AND WORK DELIVERY
    ======================================== */


    /* Update Stored Assignment */

    function updateStoredAssignment(assignmentId, action, values) {

        if (
            document.body.dataset.managementRole
                !== 'freelancer'
        ) {
            throw new Error(
                'Switch to Freelancer View first.'
            );
        }

        const projects = JSON.parse(
            sessionStorage.getItem(storageKey) || '[]'
        );

        if (!Array.isArray(projects)) {
            throw new Error('Invalid project storage.');
        }

        const project = projects.find(item =>

            item &&
            item.isPreview === true &&
            item.status === 'Awarded' &&
            item.assignment &&
            item.assignment.id === assignmentId &&
            item.assignment.freelancerId ===
                'preview-freelancer'

        );

        if (!project) {
            throw new Error('Assignment not found.');
        }

        const assignment = project.assignment;


        /* Update Project Progress */

        if (action === 'progress') {

            if (
                ![
                    'In Progress',
                    'Ready for Delivery',
                    'Revision Requested'
                ].includes(assignment.status)
            ) {
                throw new Error(
                    'Progress cannot be changed in the current assignment state.'
                );
            }

            const progress = Number(values.progress);

            if (
                !Number.isInteger(progress) ||
                progress < 0 ||
                progress > 100
            ) {
                throw new Error(
                    'Progress must be a whole number between 0 and 100.'
                );
            }

            assignment.progress = progress;

            if (assignment.status !== 'Revision Requested') {

                assignment.status = progress === 100

                    ? 'Ready for Delivery'

                    : 'In Progress';

            }

        }


        /* Submit Completed Work */

        else if (action === 'delivery') {

            if (
                assignment.progress !== 100 ||
                ![
                    'Ready for Delivery',
                    'Revision Requested'
                ].includes(assignment.status)
            ) {
                throw new Error(
                    'The assignment must be ready for delivery before submitting work.'
                );
            }

            const deliveryLink =
                values.deliveryLink.trim();

            const completionNotes =
                values.completionNotes.trim();

            let url;

            try {

                url = new URL(deliveryLink);

                if (url.protocol !== 'https:') {
                    throw new Error('Invalid URL');
                }

            } catch (error) {

                throw new Error(
                    'Enter a valid HTTPS project delivery link.'
                );

            }

            if (
                completionNotes.length < 10 ||
                completionNotes.length > 3000
            ) {
                throw new Error(
                    'Completion notes must contain between 10 and 3000 characters.'
                );
            }

            assignment.delivery = {

                link: url.href,

                notes: completionNotes,

                submittedAt: new Date().toISOString()

            };

            assignment.status = 'Awaiting Approval';

        }

        else {

            throw new Error('Invalid assignment action.');

        }


        /* Save Updated Assignment */

        assignment.updatedAt =
            new Date().toISOString();

        sessionStorage.setItem(

            storageKey,

            JSON.stringify(projects)

        );

        return assignment;

    }


    /* Show Assignment Feedback */

    function showAssignmentFeedback(text, type) {

        const message = document.getElementById(
            'previewAssignmentMessage'
        );

        if (!message) {
            return;
        }

        message.textContent = text;

        message.dataset.feedbackType = type;

        message.hidden = false;

    }


    /* Handle Assignment Form Submission */

    function handleAssignmentAction(
        event,
        assignment,
        action
    ) {

        event.preventDefault();

        const form = event.currentTarget;

        if (!form.reportValidity()) {
            return;
        }

        const values = Object.fromEntries(
            new FormData(form).entries()
        );

        try {

            updateStoredAssignment(

                assignment.id,

                action,

                values

            );

            synchronizeAssignments();

            showAssignmentFeedback(

                action === 'progress'

                    ? 'Project progress updated successfully.'

                    : 'Completed work submitted successfully. The assignment is now awaiting client approval.',

                'success'

            );

        } catch (error) {

            showAssignmentFeedback(
                error.message,
                'error'
            );

        }

    }


    /* Create Freelancer Assignment Controls */

    function createAssignmentControls(assignment) {

        const container = element(

            'div',

            'nh-preview-assignment-controls'

        );

        if (
            ![
                'In Progress',
                'Ready for Delivery',
                'Revision Requested'
            ].includes(assignment.status)
        ) {
            return container;
        }


        /* Progress Update Form */

        const progressForm =
            document.createElement('form');

        progressForm.className =
            'nh-assignment-action-form';

        progressForm.innerHTML = `
            <h4>Update Project Progress</h4>

            <label>
                Project Completion Percentage

                <input type="number"
                    name="progress"
                    min="0"
                    max="100"
                    step="1"
                    required>
            </label>

            <button type="submit"
                    class="nh-assignment-action-btn">

                Update Progress

            </button>
        `;

        progressForm.elements.namedItem(
            'progress'
        ).value = assignment.progress;

        progressForm.addEventListener(

            'submit',

            function (event) {

                handleAssignmentAction(
                    event,
                    assignment,
                    'progress'
                );

            }

        );

        container.appendChild(progressForm);


        /* Work Submission Form */

        const deliveryForm =
            document.createElement('form');

        deliveryForm.className =
            'nh-assignment-action-form';

        deliveryForm.innerHTML = `
            <h4>Submit Completed Work</h4>

            <label>
                Project Delivery Link *

                <input type="url"
                    name="deliveryLink"
                    placeholder="https://example.com/project-delivery"
                    maxlength="1000"
                    required>
            </label>

            <label>
                Completion Notes *

                <textarea name="completionNotes"
                        rows="4"
                        minlength="10"
                        maxlength="3000"
                        placeholder="Describe your completed work..."
                        required></textarea>
            </label>

            <button type="submit"
                    class="nh-assignment-action-btn">

                Submit Completed Work

            </button>
        `;

        const canDeliver =
            assignment.progress === 100;

        Array.from(deliveryForm.elements)
            .forEach(function (field) {

                field.disabled = !canDeliver;

            });

        if (!canDeliver) {

            deliveryForm.appendChild(

                element(

                    'p',

                    'nh-preview-assignment-notice',

                    'Reach 100% progress before submitting completed work.'

                )

            );

        }

        deliveryForm.addEventListener(

            'submit',

            function (event) {

                handleAssignmentAction(
                    event,
                    assignment,
                    'delivery'
                );

            }

        );

        container.appendChild(deliveryForm);

        return container;

    }


    /* Display Submitted Project Delivery */

    function createDeliveryDetails(assignment) {

        const container = element(

            'div',

            'nh-assignment-delivery-details'

        );

        if (!assignment.delivery) {

            container.hidden = true;

            return container;

        }

        container.appendChild(

            element(
                'h4',
                '',
                'Submitted Work'
            )

        );

        try {

            const url = new URL(
                assignment.delivery.link
            );

            if (url.protocol === 'https:') {

                const link = element(

                    'a',

                    'nh-assignment-delivery-link',

                    'View Project Delivery'

                );

                link.href = url.href;

                link.target = '_blank';

                link.rel = 'noopener noreferrer';

                container.appendChild(link);

            }

        } catch (error) {

            /* Ignore invalid delivery links */

        }

        container.appendChild(

            element(

                'p',

                '',

                assignment.delivery.notes

            )

        );

        container.appendChild(

            element(

                'small',

                'nh-preview-assignment-notice',

                'Submitted work is available for client review.'

            )

        );

        return container;

    }


    /* ========================================
    CLIENT APPROVAL, PAYMENTS AND REVIEWS
    ======================================== */

    function getLocalDate() {

        const now = new Date();

        return new Date(
            now.getTime() -
            now.getTimezoneOffset() * 60000
        ).toISOString().slice(0, 10);

    }


    /* Update Assignment As Client */

    function updateClientAssignment(
        assignmentId,
        action,
        values
    ) {

        if (
            document.body.dataset.managementRole
                !== 'client'
        ) {
            throw new Error(
                'Switch to Client View first.'
            );
        }

        const projects = JSON.parse(
            sessionStorage.getItem(storageKey) || '[]'
        );

        if (!Array.isArray(projects)) {
            throw new Error('Invalid project storage.');
        }

        const project = projects.find(item =>

            item &&
            item.isPreview === true &&
            item.clientId === 'preview-client' &&
            item.assignment &&
            item.assignment.id === assignmentId

        );

        if (!project) {
            throw new Error('Assignment not found.');
        }

        const assignment = project.assignment;


        /* Approve Completed Project */

        if (action === 'approve') {

            if (
                assignment.status !== 'Awaiting Approval' ||
                assignment.progress !== 100 ||
                !assignment.delivery
            ) {
                throw new Error(
                    'The project is not awaiting approval.'
                );
            }

            assignment.status = 'Completed';

            assignment.approvedAt =
                new Date().toISOString();

            project.status = 'Completed';

        }


        /* Request Project Revisions */

        else if (action === 'revision') {

            if (
                assignment.status !== 'Awaiting Approval'
            ) {
                throw new Error(
                    'The project is not awaiting review.'
                );
            }

            const feedback = String(
                values.feedback || ''
            ).trim();

            if (
                !feedback ||
                feedback.length > 3000
            ) {
                throw new Error(
                    'Enter valid revision feedback.'
                );
            }

            assignment.revisionFeedback = feedback;

            assignment.revisionRequestedAt =
                new Date().toISOString();

            assignment.status = 'Revision Requested';

        }


        /* Record External Payment */

        else if (action === 'payment') {

            if (assignment.status !== 'Completed') {

                throw new Error(
                    'Approve the project before recording payment.'
                );

            }

            if (assignment.payment) {

                throw new Error(
                    'A payment has already been recorded.'
                );

            }

            const methods = [
                'Bank Transfer',
                'Card Payment',
                'Other'
            ];

            const reference = String(
                values.reference || ''
            ).trim();

            if (
                !methods.includes(values.method) ||
                !reference ||
                reference.length > 100 ||
                !values.paymentDate ||
                values.paymentDate > getLocalDate() ||
                !Number.isFinite(assignment.agreedPrice) ||
                assignment.agreedPrice <= 0
            ) {

                throw new Error(
                    'Enter valid payment details.'
                );

            }

            assignment.payment = {

                id: 'PAY-' + crypto.randomUUID(),

                assignmentId: assignment.id,

                amount: assignment.agreedPrice,

                currency: 'USD',

                method: values.method,

                reference: reference,

                paymentDate: values.paymentDate,

                status: 'Recorded - Unverified',

                recordedAt: new Date().toISOString()

            };

        }


        /* Submit Client Review */

        else if (action === 'review') {

            if (assignment.status !== 'Completed') {

                throw new Error(
                    'Only completed projects can be reviewed.'
                );

            }

            if (assignment.review) {

                throw new Error(
                    'A review has already been submitted.'
                );

            }

            const rating = Number(values.rating);

            const comment = String(
                values.comment || ''
            ).trim();

            if (
                !Number.isInteger(rating) ||
                rating < 1 ||
                rating > 5 ||
                !comment ||
                comment.length > 3000
            ) {

                throw new Error(
                    'Enter a valid rating and review comment.'
                );

            }

            assignment.review = {

                id: 'REV-' + crypto.randomUUID(),

                assignmentId: assignment.id,

                rating: rating,

                comment: comment,

                submittedAt: new Date().toISOString()

            };

        }

        else {

            throw new Error('Invalid client action.');

        }


        /* Save Updated Project */

        assignment.updatedAt =
            new Date().toISOString();

        sessionStorage.setItem(

            storageKey,

            JSON.stringify(projects)

        );

    }


    /* Handle Client Form Submission */

    function handleClientAction(
        event,
        assignment,
        action
    ) {

        event.preventDefault();

        const form = event.currentTarget;

        if (!form.reportValidity()) {
            return;
        }

        const values = Object.fromEntries(
            new FormData(form).entries()
        );

        const messages = {

            approve:
                'Project approved successfully.',

            revision:
                'Revision feedback sent to the freelancer.',

            payment:
                'Payment recorded successfully. Verification is still pending.',

            review:
                'Review submitted successfully.'

        };

        try {

            updateClientAssignment(

                assignment.id,

                action,

                values

            );

            synchronizeAssignments();

            showAssignmentFeedback(

                messages[action],

                'success'

            );

        } catch (error) {

            showAssignmentFeedback(

                error.message,

                'error'

            );

        }

    }


    /* Create Client Action Forms */

    function createClientControls(assignment) {

        const container = element(

            'div',

            'nh-preview-client-controls'

        );


        /* Project Approval And Revisions */

        if (
            assignment.status === 'Awaiting Approval'
        ) {

            const form =
                document.createElement('form');

            form.className =
                'nh-assignment-action-form';

            form.innerHTML = `
                <h4>Review Completed Work</h4>

                <label>
                    Revision Feedback

                    <textarea name="feedback"
                            rows="4"
                            maxlength="3000"
                            placeholder="Describe any corrections required..."></textarea>
                </label>

                <button type="submit"
                        value="approve"
                        class="nh-assignment-action-btn">

                    Approve Project

                </button>

                <button type="submit"
                        value="revision"
                        class="nh-assignment-action-btn nh-revision-btn">

                    Request Revisions

                </button>
            `;

            form.addEventListener(
                'submit',

                function (event) {

                    handleClientAction(

                        event,

                        assignment,

                        event.submitter
                            ? event.submitter.value
                            : 'approve'

                    );

                }
            );

            container.appendChild(form);

        }


        /* Completed Project Controls */

        if (assignment.status === 'Completed') {


            /* Payment Recording Form */

            if (!assignment.payment) {

                const paymentForm =
                    document.createElement('form');

                paymentForm.className =
                    'nh-assignment-action-form';

                paymentForm.innerHTML = `
                    <h4>Record Project Payment</h4>

                    <label>
                        Agreed Payment Amount (USD)

                        <input name="amount"
                            type="number"
                            readonly>
                    </label>

                    <label>
                        Payment Method *

                        <select name="method" required>

                            <option value="">
                                Select payment method
                            </option>

                            <option>Bank Transfer</option>

                            <option>Card Payment</option>

                            <option>Other</option>

                        </select>
                    </label>

                    <label>
                        Transaction Reference *

                        <input name="reference"
                            type="text"
                            maxlength="100"
                            required>
                    </label>

                    <label>
                        Payment Date *

                        <input name="paymentDate"
                            type="date"
                            required>
                    </label>

                    <button type="submit"
                            class="nh-assignment-action-btn">

                        Record Payment (Preview)

                    </button>
                `;

                paymentForm.elements.amount.value =
                    assignment.agreedPrice.toFixed(2);

                paymentForm.elements.paymentDate.value =
                    getLocalDate();

                paymentForm.elements.paymentDate.max =
                    getLocalDate();

                paymentForm.addEventListener(
                    'submit',

                    function (event) {

                        handleClientAction(
                            event,
                            assignment,
                            'payment'
                        );

                    }
                );

                container.appendChild(paymentForm);

            }


            /* Client Review Form */

            if (!assignment.review) {

                const reviewForm =
                    document.createElement('form');

                reviewForm.className =
                    'nh-assignment-action-form';

                reviewForm.innerHTML = `
                    <h4>Submit a Review</h4>

                    <label>
                        Rating *

                        <select name="rating" required>

                            <option value="">
                                Select a rating
                            </option>

                            <option value="5">5 Stars</option>

                            <option value="4">4 Stars</option>

                            <option value="3">3 Stars</option>

                            <option value="2">2 Stars</option>

                            <option value="1">1 Star</option>

                        </select>
                    </label>

                    <label>
                        Review Comment *

                        <textarea name="comment"
                                rows="4"
                                maxlength="3000"
                                placeholder="Share your experience with the freelancer..."
                                required></textarea>
                    </label>

                    <button type="submit"
                            class="nh-assignment-action-btn">

                        Submit Review

                    </button>
                `;

                reviewForm.addEventListener(
                    'submit',

                    function (event) {

                        handleClientAction(
                            event,
                            assignment,
                            'review'
                        );

                    }
                );

                container.appendChild(reviewForm);

            }

        }

        return container;

    }


    /* Display Revision Feedback */

    function createRevisionDetails(assignment) {

        const container = element(

            'div',

            'nh-assignment-revision'

        );

        if (
            !assignment.revisionFeedback ||
            assignment.status === 'Completed'
        ) {

            container.hidden = true;

            return container;

        }

        container.append(

            element(
                'h4',
                '',
                assignment.status === 'Awaiting Approval'
                    ? 'Previous Revision Feedback'
                    : 'Revision Requested'
            ),

            element(
                'p',
                '',
                assignment.revisionFeedback
            )

        );

        return container;

    }


    /* Display Payment And Review Records */

    function createCompletionRecords(assignment) {

        const container = element(

            'div',

            'nh-assignment-completion-records'

        );

        if (assignment.payment) {

            const payment = assignment.payment;

            const card = element(
                'div',
                'nh-assignment-record'
            );

            card.append(

                element('h4', '', 'Payment Record'),

                element(
                    'strong',
                    '',
                    formatCurrency(payment.amount)
                ),

                element(
                    'p',
                    '',
                    'Method: ' + payment.method
                ),

                element(
                    'p',
                    '',
                    'Reference: ' + payment.reference
                ),

                element(
                    'p',
                    '',
                    'Status: ' + payment.status
                )

            );

            container.appendChild(card);

        }

        if (assignment.review) {

            const review = assignment.review;

            const card = element(
                'div',
                'nh-assignment-record'
            );

            card.append(

                element('h4', '', 'Project Review'),

                element(
                    'p',
                    'nh-assignment-review-stars',
                    '★'.repeat(review.rating) +
                    '☆'.repeat(5 - review.rating)
                ),

                element(
                    'p',
                    '',
                    review.comment
                )

            );

            container.appendChild(card);

        }

        return container;

    }


    /* Create Assignment Card */

    function createAssignmentCard(assignment) {

        const card = element(
            'article',
            'nh-preview-assignment-card'
        );

        card.dataset.previewAssignmentId =
            assignment.id;


        /* Assignment Header */

        const header = element(
            'div',
            'nh-preview-assignment-header'
        );

        const title = element(
            'h3',
            '',
            assignment.projectTitle
        );

        const status = element(

            'span',

            'nh-preview-assignment-status',

            assignment.status

        );

        status.setAttribute(
            'data-nh-awarded-assignment-status',
            ''
        );

        status.dataset.assignmentState =

            assignment.status
                .toLowerCase()
                .replace(/\s+/g, '-');        

        header.append(title, status);


        /* Assignment Details */

        const information = element(

            'div',

            'nh-preview-assignment-grid'

        );

        information.append(

            createInformation(
                'Client',
                assignment.clientName
            ),

            createInformation(
                'Freelancer',
                assignment.freelancerName
            ),

            createInformation(
                'Agreed Price',
                formatCurrency(assignment.agreedPrice)
            ),

            createInformation(
                'Delivery Duration',
                assignment.deliveryDays + ' days'
            )

        );


        /* Assignment Progress */

        const progressHeading = element(

            'div',

            'nh-preview-assignment-header'

        );

        progressHeading.append(

            element('small', '', 'Project Progress'),

            element(
                'strong',
                '',
                assignment.progress + '%'
            )

        );

        const progressBar =
            document.createElement('progress');

        progressBar.className =
            'nh-preview-assignment-progress';

        progressBar.max = 100;

        progressBar.value = assignment.progress;

        progressBar.setAttribute(
            'aria-label',
            'Project completion progress'
        );


        /* Assignment Controls */

        const controls =
            createAssignmentControls(assignment);

        const deliveryDetails =
            createDeliveryDetails(assignment);

        const clientControls =
            createClientControls(assignment);

        const revisionDetails =
            createRevisionDetails(assignment);

        const completionRecords =
            createCompletionRecords(assignment);


        /* Assemble Assignment Card */

        card.append(

            header,

            information,

            progressHeading,

            progressBar,

            deliveryDetails,

            revisionDetails,

            controls,

            clientControls,

            completionRecords

        );

        return card;

    }


    /* ========================================
    SYNCHRONIZE PAYMENT AND REVIEW RECORDS
    ======================================== */

    function synchronizeCompletionRecords(assignments) {


        /* Existing Payment Records Table */

        const table = document.querySelector(
            '[data-nh-payment-table]'
        );

        if (table && table.tBodies.length) {

            const body = table.tBodies[0];

            body.querySelectorAll(
                '[data-preview-assignment-payment]'
            ).forEach(row => row.remove());


            assignments.forEach(function (assignment) {

                if (!assignment.payment) {
                    return;
                }

                const payment = assignment.payment;

                const row =
                    document.createElement('tr');

                row.dataset.previewAssignmentPayment =
                    payment.id;

                row.append(

                    element('td', '', payment.id),

                    element(
                        'td',
                        '',
                        assignment.projectTitle
                    ),

                    element(
                        'td',
                        '',
                        formatCurrency(payment.amount)
                    )

                );

                const statusCell =
                    document.createElement('td');

                const badge = element(

                    'span',

                    'nh-preview-recorded-status',

                    payment.status

                );

                statusCell.appendChild(badge);

                row.appendChild(statusCell);

                body.prepend(row);

            });

        }


        /* Existing Received Reviews Section */

        const reviews = document.getElementById(
            'dynamicReceivedReviews'
        );

        if (reviews) {

            reviews.querySelectorAll(
                '[data-preview-assignment-review]'
            ).forEach(card => card.remove());


            assignments.forEach(function (assignment) {

                if (!assignment.review) {
                    return;
                }

                const review = assignment.review;

                const card = element(

                    'div',

                    'activity-item nh-received-review'

                );

                card.dataset.previewAssignmentReview =
                    review.id;

                card.append(

                    element(

                        'strong',

                        'nh-received-review-title',

                        assignment.projectTitle

                    ),

                    element(

                        'div',

                        'nh-received-review-stars',

                        '★'.repeat(review.rating) +

                        '☆'.repeat(5 - review.rating)

                    ),

                    element(

                        'p',

                        'nh-received-review-comment',

                        review.comment

                    ),

                    element(

                        'small',

                        'nh-received-review-date',

                        'Client review · ' +

                        new Date(review.submittedAt)
                            .toLocaleDateString('en-GB')

                    )

                );

                reviews.prepend(card);

            });

        }

    }


    /* Load And Synchronize Assignments */

    function synchronizeAssignments() {

        const section = document.getElementById(
            'newProjectAssignments'
        );

        const list = document.getElementById(
            'previewAssignmentsList'
        );

        try {

            const projects = JSON.parse(

                sessionStorage.getItem(storageKey) ||
                '[]'

            );

            if (!Array.isArray(projects)) {
                throw new Error('Invalid project storage.');
            }

            let changed = false;

            const assignments = [];


            projects.forEach(function (project) {

                const previousAssignment =
                    project && project.assignment;

                const assignment =
                    ensureAssignment(project);

                if (assignment) {

                    assignments.push(assignment);

                    if (!previousAssignment) {
                        changed = true;
                    }

                }

            });


            /* Save Missing Assignment Records */

            if (changed) {

                sessionStorage.setItem(

                    storageKey,

                    JSON.stringify(projects)

                );

            }


            /* Display Assignments On Management Page */

            if (section && list) {

                list.replaceChildren();

                assignments.forEach(function (assignment) {

                    list.appendChild(
                        createAssignmentCard(assignment)
                    );

                });

                section.hidden =
                    assignments.length === 0;

                synchronizeCompletionRecords(assignments);    

                window.dispatchEvent(

                    new Event(
                        'neuralhire:preview-assignments-changed'
                    )

                );

            }

        } catch (error) {

            console.warn(
                'NeuralHire: Unable to synchronize assignments.',
                error
            );

        }

    }


    /* Export Assignment Creation Function */

    window.NeuralHirePreviewAssignments = {

        ensureAssignment: ensureAssignment

    };


    /* Initial Synchronization */

    synchronizeAssignments();


    /* Synchronize When Using Browser Back */

    window.addEventListener(

        'pageshow',

        synchronizeAssignments

    );

})();
