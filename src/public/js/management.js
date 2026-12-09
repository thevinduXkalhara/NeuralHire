
document.addEventListener('DOMContentLoaded', () => {

    const assignmentForm =
        document.getElementById('assignmentForm');

    const reviewForm =
        document.getElementById('reviewForm');

    const assignmentMessage =
        document.getElementById('assignmentMessage');

    const reviewMessage =
        document.getElementById('reviewMessage');


    // Assignment progress preview

    assignmentForm.addEventListener('submit', event => {

        event.preventDefault();

        const assignmentId =
            document.getElementById('assignmentId').value;

        const progress = Number(
            document.getElementById('progress').value
        );

        const progressBar =
            document.getElementById(
                'progressBar-' + assignmentId
            );

        const progressValue =
            document.getElementById(
                'progressValue-' + assignmentId
            );

        const assignmentStatus =
            document.getElementById(
                'assignmentStatus-' + assignmentId
            );

        if (
            !progressBar ||
            !Number.isInteger(progress) ||
            progress < 0 ||
            progress > 100
        ) {
            return;
        }

        progressBar.value = progress;

        progressValue.textContent = progress + '%';

        if (progress === 100) {

            assignmentStatus.textContent = 'Completed';

            assignmentStatus.className =
                'status completed';

        } else {

            assignmentStatus.textContent = 'In Progress';

            assignmentStatus.className =
                'status in-progress';

        }

        assignmentMessage.textContent =
            'Progress updated to ' +
            progress +
            '% in this preview. No database record was changed.';

    });


    // Review submission preview

    reviewForm.addEventListener('submit', event => {

        event.preventDefault();

        const rating =
            document.getElementById('rating').value;

        const reviewComment =
            document.getElementById(
                'reviewComment'
            ).value.trim();

        if (!reviewComment) {

            reviewMessage.textContent =
                'Please enter your feedback.';

            return;

        }

        reviewMessage.textContent =
            'Review preview completed with a rating of ' +
            rating +
            ' out of 5. No review was saved to the database.';

    });


    // Enable form buttons

    assignmentForm.querySelector(
        'button[type="submit"]'
    ).disabled = false;

    reviewForm.querySelector(
        'button[type="submit"]'
    ).disabled = false;

});


/* ========================================
   NEURALHIRE - WORK SUBMISSION PREVIEW
======================================== */

(function () {

    function initializeWorkSubmission() {

        const form =
            document.getElementById('workSubmissionForm');

        const message =
            document.getElementById('workSubmissionMessage');

        if (!form || !message) {
            return;
        }


        function showMessage(text, type) {

            message.textContent = text;

            message.classList.remove(
                'is-success',
                'is-error'
            );

            message.classList.add(
                type === 'success'
                    ? 'is-success'
                    : 'is-error'
            );

            message.hidden = false;

        }


        form.addEventListener('submit', function (event) {

            event.preventDefault();

            const assignmentId =
                document.getElementById(
                    'deliveryAssignment'
                ).value;

            const deliveryLink =
                document.getElementById(
                    'deliveryLink'
                ).value.trim();

            const notes =
                document.getElementById(
                    'completionNotes'
                ).value.trim();


            /* Check Assignment Selection */

            if (!assignmentId) {

                showMessage(
                    'Please select a project assignment.',
                    'error'
                );

                return;

            }


            /* Check Project Progress */

            const progressBar =
                document.getElementById(
                    'progressBar-' + assignmentId
                );

            if (!progressBar) {

                showMessage(
                    'Unable to find the selected assignment.',
                    'error'
                );

                return;

            }

            const progress = Number(progressBar.value);

            if (progress !== 100) {

                showMessage(
                    'Your project must reach 100% progress before submitting completed work.',
                    'error'
                );

                return;

            }


            /* Validate Delivery URL */

            try {

                const url = new URL(deliveryLink);

                if (url.protocol !== 'https:') {

                    throw new Error('Invalid protocol');

                }

            } catch (error) {

                showMessage(
                    'Please enter a valid HTTPS project delivery link.',
                    'error'
                );

                return;

            }


            /* Validate Completion Notes */

            if (!notes) {

                showMessage(
                    'Please enter your completion notes.',
                    'error'
                );

                return;

            }

            /* Successful Preview */

            const assignmentSelect =
                document.getElementById('deliveryAssignment');

            const assignmentName =
                assignmentSelect.selectedOptions[0]
                    .textContent.trim();

            const deliveryAccepted = document.dispatchEvent(

                new CustomEvent('neuralhire:work-submitted', {

                    cancelable: true,

                    detail: {

                        assignmentId: assignmentId,
                        assignmentName: assignmentName,
                        deliveryLink: deliveryLink,
                        completionNotes: notes

                    }

                })

            );

            if (!deliveryAccepted) {

                showMessage(
                    'This project is already awaiting approval or has been approved.',
                    'error'
                );

                return;

            }

            showMessage(
                'Work submission preview successful. The completed work is now available in the client approval section below. No database record was changed.',
                'success'
            );


        });

    }


    if (document.readyState === 'loading') {

        document.addEventListener(
            'DOMContentLoaded',
            initializeWorkSubmission
        );

    } else {

        initializeWorkSubmission();

    }

})();


/* ========================================
   NEURALHIRE - CLIENT APPROVAL PREVIEW
======================================== */

(function () {

    function initializeClientApproval() {

        const assignmentSelect =
            document.getElementById('approvalAssignment');

        if (!assignmentSelect) {
            return;
        }

        const details =
            document.getElementById('approvalDetails');

        const projectName =
            document.getElementById('approvalProjectName');

        const deliveryLink =
            document.getElementById('approvalDeliveryLink');

        const completionNotes =
            document.getElementById('approvalCompletionNotes');

        const status =
            document.getElementById('approvalStatus');

        const feedback =
            document.getElementById('approvalFeedback');

        const approveButton =
            document.getElementById('approveProjectBtn');

        const revisionButton =
            document.getElementById('requestRevisionBtn');

        const message =
            document.getElementById('approvalMessage');


        /* Temporary Preview Records */

        const submittedWork = new Map();


        /* Display Feedback Message */

        function showApprovalMessage(text, type) {

            message.textContent = text;

            message.classList.remove(
                'is-success',
                'is-error'
            );

            message.classList.add(
                type === 'success'
                    ? 'is-success'
                    : 'is-error'
            );

            message.hidden = false;

        }


        /* Display Selected Project */

        function displaySelectedProject() {

            const record =
                submittedWork.get(assignmentSelect.value);

            message.hidden = true;

            details.hidden = !record;

            const canReview =
                record && record.status === 'pending';

            approveButton.disabled = !canReview;
            revisionButton.disabled = !canReview;
            feedback.disabled = !canReview;

            if (!record) {

                feedback.value = '';

                deliveryLink.removeAttribute('href');

                return;

            }

            projectName.textContent =
                record.assignmentName;

            deliveryLink.href =
                record.deliveryLink;

            completionNotes.textContent =
                record.completionNotes;

            feedback.value =
                record.feedback || '';

            status.dataset.state =
                record.status;

            const statusLabels = {

                pending: 'Awaiting Approval',
                approved: 'Completed',
                revision: 'Revision Requested'

            };

            status.textContent =
                statusLabels[record.status];

        }


        /* Receive Freelancer Submission */

        document.addEventListener(
            'neuralhire:work-submitted',

            function (event) {

                const submission = event.detail;

                const existingRecord =
                    submittedWork.get(
                        submission.assignmentId
                    );

                if (
                    existingRecord &&
                    (
                        existingRecord.status === 'approved' ||
                        existingRecord.status === 'pending'
                    )
                ) {

                    event.preventDefault();

                    return;

                }

                submittedWork.set(

                    submission.assignmentId,

                    {

                        ...submission,

                        status: 'pending',
                        feedback: ''

                    }

                );

                const existingOption =
                    Array.from(assignmentSelect.options)
                        .find(option =>
                            option.value ===
                            submission.assignmentId
                        );

                if (!existingOption) {

                    const option =
                        document.createElement('option');

                    option.value =
                        submission.assignmentId;

                    option.textContent =
                        submission.assignmentName;

                    assignmentSelect.appendChild(option);

                }

                assignmentSelect.value =
                    submission.assignmentId;

                displaySelectedProject();

            }

        );


        /* Select Submitted Project */

        assignmentSelect.addEventListener(
            'change',
            displaySelectedProject
        );


        /* Approve Project */

        approveButton.addEventListener(
            'click',

            function () {

                const record =
                    submittedWork.get(
                        assignmentSelect.value
                    );

                if (
                    !record ||
                    record.status !== 'pending'
                ) {
                    return;
                }

                record.feedback =
                    feedback.value.trim();


                record.status = 'approved';

                displaySelectedProject();


                /* Notify the Payment Section */

                document.dispatchEvent(

                    new CustomEvent('neuralhire:project-approved', {

                        detail: {

                            assignmentId: record.assignmentId,

                            assignmentName: record.assignmentName

                        }

                    })

                );


                showApprovalMessage(

                    'Project approved successfully in this preview. The approval status is now Completed. No database record was changed.',

                    'success'

                );

            }

        );


        /* Request Project Revisions */

        revisionButton.addEventListener(
            'click',

            function () {

                const record =
                    submittedWork.get(
                        assignmentSelect.value
                    );

                if (
                    !record ||
                    record.status !== 'pending'
                ) {
                    return;
                }

                const revisionNotes =
                    feedback.value.trim();

                if (!revisionNotes) {

                    showApprovalMessage(

                        'Please explain the required revisions before submitting your request.',

                        'error'

                    );

                    feedback.focus();

                    return;

                }

                record.feedback = revisionNotes;


                record.status = 'revision';

                displaySelectedProject();

                /* Notify the Project Assignment Card */

                document.dispatchEvent(

                    new CustomEvent(
                        'neuralhire:revision-requested',
                        {
                            detail: {
                                assignmentId: record.assignmentId,
                                assignmentName: record.assignmentName,
                                feedback: record.feedback
                            }
                        }
                    )

                );

                showApprovalMessage(


                    'Revisions requested successfully in this preview. The freelancer can submit the revised work again. No database record was changed.',

                    'success'

                );

            }

        );

        displaySelectedProject();

    }


    if (document.readyState === 'loading') {

        document.addEventListener(
            'DOMContentLoaded',
            initializeClientApproval
        );

    } else {

        initializeClientApproval();

    }

})();


/* ========================================
   NEURALHIRE - PAYMENT RECORD PREVIEW
======================================== */

(function () {

    function initializePaymentRecording() {

        const form =
            document.getElementById('paymentRecordForm');

        if (!form) {
            return;
        }

        const assignmentSelect =
            document.getElementById('paymentAssignment');

        const summary =
            document.getElementById('paymentSummary');

        const agreedAmount =
            document.getElementById('agreedPaymentAmount');

        const amountInput =
            document.getElementById('paymentAmount');

        const methodInput =
            document.getElementById('paymentMethod');

        const dateInput =
            document.getElementById('paymentDate');

        const referenceInput =
            document.getElementById('paymentReference');

        const receiptInput =
            document.getElementById('paymentReceiptLink');

        const status =
            document.getElementById('currentPaymentStatus');

        const submitButton =
            document.getElementById('recordPaymentBtn');

        const message =
            document.getElementById('paymentRecordMessage');


        /* Temporary Preview Records */

        const approvedProjects = new Map();

        const recordedPayments = new Map();


        /* Demonstration Project Amounts */

        const previewAmounts = {

            '1': 500,

            '2': 850

        };


        /* Prevent Future Payment Dates */

        const now = new Date();

        const today = new Date(
            now.getTime() -
            now.getTimezoneOffset() * 60000
        ).toISOString().slice(0, 10);

        dateInput.max = today;


        /* Format Currency */

        function formatCurrency(amount) {

            return new Intl.NumberFormat('en-US', {

                style: 'currency',

                currency: 'USD'

            }).format(amount);

        }


        /* Show Feedback Message */

        function showPaymentMessage(text, type) {

            message.textContent = text;

            message.classList.remove(
                'is-success',
                'is-error'
            );

            message.classList.add(
                type === 'success'
                    ? 'is-success'
                    : 'is-error'
            );

            message.hidden = false;

        }


        /* Display Selected Project */

        function displayPaymentProject() {

            const assignmentId =
                assignmentSelect.value;

            const project =
                approvedProjects.get(assignmentId);

            const payment =
                recordedPayments.get(assignmentId);

            const hasProject = Boolean(project);

            const canRecord =
                hasProject && !payment;

            summary.hidden = !hasProject;

            message.hidden = true;


            /* Enable or Disable Fields */

            amountInput.disabled = !hasProject;

            methodInput.disabled = !canRecord;

            dateInput.disabled = !canRecord;

            referenceInput.disabled = !canRecord;

            receiptInput.disabled = !canRecord;

            submitButton.disabled = !canRecord;


            /* Reset or Display Payment Details */

            methodInput.value =
                payment ? payment.method : '';

            dateInput.value =
                payment ? payment.date : '';

            referenceInput.value =
                payment ? payment.reference : '';

            receiptInput.value =
                payment ? payment.receiptLink : '';

            amountInput.value =
                project ? project.amount.toFixed(2) : '';


            if (!project) {

                agreedAmount.textContent = '$0.00';

                return;

            }


            agreedAmount.textContent =
                formatCurrency(project.amount);


            status.dataset.state =
                payment ? 'recorded' : 'pending';

            status.textContent =
                payment
                    ? 'Recorded - Unverified'
                    : 'Pending';

        }


        /* Receive Approved Projects */

        document.addEventListener(

            'neuralhire:project-approved',

            function (event) {

                const project = event.detail;

                const assignmentId =
                    String(project.assignmentId);

                const amount =
                    previewAmounts[assignmentId];

                if (!Number.isFinite(amount)) {

                    showPaymentMessage(

                        'No demonstration payment amount is available for this project.',

                        'error'

                    );

                    return;

                }


                approvedProjects.set(

                    assignmentId,

                    {

                        assignmentId: assignmentId,

                        assignmentName:
                            project.assignmentName,

                        amount: amount

                    }

                );


                /* Avoid Duplicate Dropdown Options */

                const existingOption =
                    Array.from(assignmentSelect.options)
                        .find(option =>
                            option.value === assignmentId
                        );

                if (!existingOption) {

                    const option =
                        document.createElement('option');

                    option.value = assignmentId;

                    option.textContent =
                        project.assignmentName;

                    assignmentSelect.appendChild(option);

                }


                assignmentSelect.value = assignmentId;

                displayPaymentProject();

            }

        );


        /* Handle Project Selection */

        assignmentSelect.addEventListener(

            'change',

            displayPaymentProject

        );


        /* Record Payment */

        form.addEventListener(

            'submit',

            function (event) {

                event.preventDefault();

                const assignmentId =
                    assignmentSelect.value;

                const project =
                    approvedProjects.get(assignmentId);


                /* Check Project Approval */

                if (!project) {

                    showPaymentMessage(

                        'Please select an approved project.',

                        'error'

                    );

                    return;

                }


                /* Prevent Duplicate Payments */

                if (recordedPayments.has(assignmentId)) {

                    showPaymentMessage(

                        'A payment has already been recorded for this project.',

                        'error'

                    );

                    return;

                }


                const method = methodInput.value;

                const date = dateInput.value;

                const reference =
                    referenceInput.value.trim();

                const receiptLink =
                    receiptInput.value.trim();


                /* Validate Payment Information */

                if (!method || !date || !reference) {

                    showPaymentMessage(

                        'Please complete all required payment fields.',

                        'error'

                    );

                    return;

                }


                if (date > today) {

                    showPaymentMessage(

                        'The payment date cannot be in the future.',

                        'error'

                    );

                    return;

                }


                /* Validate Optional Receipt Link */

                if (receiptLink) {

                    try {

                        const url = new URL(receiptLink);

                        if (

                            url.protocol !== 'https:' ||

                            url.hostname !==
                                'drive.google.com'

                        ) {

                            throw new Error(
                                'Invalid receipt URL'
                            );

                        }

                    } catch (error) {

                        showPaymentMessage(

                            'Please enter a valid HTTPS Google Drive receipt link.',

                            'error'

                        );

                        return;

                    }

                }


                /* Create Temporary Payment Record */

                const payment = {

                    assignmentId: assignmentId,

                    assignmentName:
                        project.assignmentName,

                    amount: project.amount,

                    method: method,

                    date: date,

                    reference: reference,

                    receiptLink: receiptLink,

                    status: 'recorded'

                };


                recordedPayments.set(

                    assignmentId,

                    payment

                );


                /* Notify Other Preview Sections */

                document.dispatchEvent(

                    new CustomEvent(
                        'neuralhire:payment-recorded',

                        {

                            detail: { ...payment }

                        }

                    )

                );


                /* Update Payment Interface */

                displayPaymentProject();


                showPaymentMessage(

                    'Payment recorded successfully in this preview. Verification is pending. No real payment was processed and no database record was changed.',

                    'success'

                );

            }

        );


        displayPaymentProject();

    }


    if (document.readyState === 'loading') {

        document.addEventListener(

            'DOMContentLoaded',

            initializePaymentRecording

        );

    } else {

        initializePaymentRecording();

    }

})();


/* ========================================
   NEURALHIRE - PROJECT STATUS SYNCHRONIZATION
======================================== */

(function () {

    function initializeProjectStatusSync() {

        const progressForm = document.querySelector(
            '[data-nh-progress-form]'
        );

        const progressMessage = document.getElementById(
            'nhProgressMessage'
        );

        if (!progressForm || !progressMessage) {
            return;
        }


        /* Temporary Project States */

        const projectStates = new Map();


        /* Project Status Labels */

        const statusLabels = {

            progress: 'In Progress',

            ready: 'Ready for Delivery',

            pending: 'Awaiting Approval',

            revision: 'Revision Requested',

            approved: 'Completed'

        };


        /* Find Existing Assignment Card Elements */

        function getAssignmentElements(assignmentId) {

            return {

                bar: document.getElementById(
                    'progressBar-' + assignmentId
                ),

                value: document.getElementById(
                    'progressValue-' + assignmentId
                ),

                status: document.getElementById(
                    'assignmentStatus-' + assignmentId
                )

            };

        }


        /* Read Current Project State */

        function getProjectState(assignmentId) {

            if (projectStates.has(assignmentId)) {

                return projectStates.get(assignmentId);

            }

            const elements =
                getAssignmentElements(assignmentId);

            if (!elements.bar || !elements.status) {
                return null;
            }

            const existingStatus =
                elements.status.textContent
                    .trim()
                    .toLowerCase();

            if (existingStatus === 'completed') {

                return 'approved';

            }

            return Number(elements.bar.value) === 100
                ? 'ready'
                : 'progress';

        }


        /* Update Assignment Card Status */

        function updateProjectStatus(
            assignmentId,
            newState
        ) {

            const elements =
                getAssignmentElements(assignmentId);

            if (
                !elements.status ||
                !statusLabels[newState]
            ) {
                return;
            }

            projectStates.set(
                assignmentId,
                newState
            );

            elements.status.textContent =
                statusLabels[newState];

            elements.status.dataset.nhState =
                newState;

        }


        /* Display Progress Feedback */

        function showProgressMessage(text, type) {

            progressMessage.textContent = text;

            progressMessage.classList.remove(
                'is-success',
                'is-error'
            );

            progressMessage.classList.add(
                type === 'success'
                    ? 'is-success'
                    : 'is-error'
            );

            progressMessage.hidden = false;

        }


        /* Synchronized Progress Update */

        document.addEventListener(

            'submit',

            function (event) {

                if (event.target !== progressForm) {
                    return;
                }

                event.preventDefault();

                /*
                 * Prevent the old progress handler
                 * from automatically marking the
                 * project as Completed at 100%.
                 */

                event.stopImmediatePropagation();


                const assignmentInput =
                    progressForm.querySelector('select');

                const progressInput =
                    progressForm.querySelector(
                        'input[type="number"]'
                    );

                if (!assignmentInput || !progressInput) {

                    showProgressMessage(
                        'Unable to find the progress form fields.',
                        'error'
                    );

                    return;

                }

                const assignmentId =
                    assignmentInput.value;

                const progress =
                    Number(progressInput.value);


                /* Validate Progress */

                if (
                    !assignmentId ||
                    progressInput.value.trim() === '' ||
                    !Number.isInteger(progress) ||
                    progress < 0 ||
                    progress > 100
                ) {

                    showProgressMessage(
                        'Please select an assignment and enter a whole number between 0 and 100.',
                        'error'
                    );

                    return;

                }


                const currentState =
                    getProjectState(assignmentId);


                /* Prevent Editing Approved Projects */

                if (currentState === 'approved') {

                    showProgressMessage(
                        'This project has already been approved and cannot be modified.',
                        'error'
                    );

                    return;

                }


                /* Prevent Editing Work Under Review */

                if (currentState === 'pending') {

                    showProgressMessage(
                        'This project is awaiting client approval. Progress cannot be modified until revisions are requested.',
                        'error'
                    );

                    return;

                }


                const elements =
                    getAssignmentElements(assignmentId);

                if (
                    !elements.bar ||
                    !elements.value ||
                    !elements.status
                ) {

                    showProgressMessage(
                        'Unable to find the selected assignment card.',
                        'error'
                    );

                    return;

                }


                /* Update Progress Bar and Percentage */

                elements.bar.value = progress;

                elements.value.textContent =
                    progress + '%';


                /* Determine New Project Status */

                let newState;

                if (currentState === 'revision') {

                    newState = 'revision';

                } else if (progress === 100) {

                    newState = 'ready';

                } else {

                    newState = 'progress';

                }

                updateProjectStatus(
                    assignmentId,
                    newState
                );


                /* Display Updated Status */

                showProgressMessage(

                    'Progress updated to ' +
                    progress +
                    '%. Project status: ' +
                    statusLabels[newState] +
                    '. No database record was changed.',

                    'success'

                );

            },

            true

        );


        /* Freelancer Submits Completed Work */

        document.addEventListener(

            'neuralhire:work-submitted',

            function (event) {

                if (event.defaultPrevented) {
                    return;
                }

                updateProjectStatus(

                    String(event.detail.assignmentId),

                    'pending'

                );

            }

        );


        /* Client Requests Revisions */

        document.addEventListener(

            'neuralhire:revision-requested',

            function (event) {

                updateProjectStatus(

                    String(event.detail.assignmentId),

                    'revision'

                );

            }

        );


        /* Client Approves Completed Work */

        document.addEventListener(

            'neuralhire:project-approved',

            function (event) {

                updateProjectStatus(

                    String(event.detail.assignmentId),

                    'approved'

                );

            }

        );

    }


    if (document.readyState === 'loading') {

        document.addEventListener(

            'DOMContentLoaded',

            initializeProjectStatusSync

        );

    } else {

        initializeProjectStatusSync();

    }

})();


/* ========================================
   NEURALHIRE - PAYMENT TABLE SYNCHRONIZATION
======================================== */

(function () {

    function initializePaymentTableSync() {

        const table = document.querySelector(
            '[data-nh-payment-table]'
        );

        if (!table) {
            return;
        }

        const tableBody = table.tBodies[0];

        if (!tableBody) {
            return;
        }


        /* Existing Demonstration Payment IDs */

        const paymentIds = {

            '1': 'PAY001',

            '2': 'PAY002'

        };


        /* Format Payment Amount */

        function formatCurrency(amount) {

            return new Intl.NumberFormat('en-US', {

                style: 'currency',

                currency: 'USD'

            }).format(amount);

        }


        /* Find Existing Payment Record */

        function findPaymentRow(payment) {

            const assignmentId =
                String(payment.assignmentId);

            const paymentId =
                paymentIds[assignmentId];

            const rows =
                Array.from(tableBody.rows);

            return rows.find(function (row) {

                if (row.cells.length !== 4) {
                    return false;
                }

                return (

                    row.dataset.assignmentId ===
                        assignmentId ||

                    (
                        paymentId &&
                        row.cells[0].textContent.trim()
                            === paymentId
                    ) ||

                    row.cells[1].textContent.trim()
                        === payment.assignmentName

                );

            });

        }


        /* Update Payment Status */

        function updatePaymentStatus(cell) {

            const statusBadge =
                document.createElement('span');

            statusBadge.className =
                'nh-payment-record-status';

            statusBadge.dataset.paymentState =
                'recorded';

            statusBadge.textContent =
                'Recorded - Unverified';

            cell.replaceChildren(statusBadge);

        }


        /* Receive Newly Recorded Payment */

        document.addEventListener(

            'neuralhire:payment-recorded',

            function (event) {

                const payment = event.detail;

                if (
                    !payment ||
                    !payment.assignmentId ||
                    !payment.assignmentName ||
                    !Number.isFinite(payment.amount) ||
                    payment.amount <= 0
                ) {
                    return;
                }


                const assignmentId =
                    String(payment.assignmentId);

                let row = findPaymentRow(payment);


                /* Create Record Only If Missing */

                if (!row) {

                    row = tableBody.insertRow();

                    const idCell = row.insertCell();
                    const projectCell = row.insertCell();

                    row.insertCell();
                    row.insertCell();

                    idCell.textContent =
                        paymentIds[assignmentId] ||
                        'DEMO-' + assignmentId;

                    projectCell.textContent =
                        payment.assignmentName;

                }


                /* Associate Row With Assignment */

                row.dataset.assignmentId =
                    assignmentId;


                /* Update Project and Amount */

                row.cells[1].textContent =
                    payment.assignmentName;

                row.cells[2].textContent =
                    formatCurrency(payment.amount);


                /* Update Payment Status */

                updatePaymentStatus(row.cells[3]);


                /* Highlight Updated Record */

                row.classList.remove(
                    'nh-payment-row-updated'
                );

                void row.offsetWidth;

                row.classList.add(
                    'nh-payment-row-updated'
                );

            }

        );

    }


    if (document.readyState === 'loading') {

        document.addEventListener(
            'DOMContentLoaded',
            initializePaymentTableSync
        );

    } else {

        initializePaymentTableSync();

    }

})();


/* ========================================
   NEURALHIRE - ROLE BASED PREVIEW
======================================== */

(function () {

    function initializeManagementRoles() {

        const rolePanel = document.getElementById(
            'management-role-preview'
        );

        if (!rolePanel) {
            return;
        }

        const roleButtons = rolePanel.querySelectorAll(
            '[data-preview-role]'
        );

        const roleTitle = document.getElementById(
            'managementRoleTitle'
        );

        const roleDescription = document.getElementById(
            'managementRoleDescription'
        );


        /* Find Existing Project Management Sections */

        const progressSection =
            document.getElementById('update-assignment');

        const deliverySection =
            document.getElementById('submit-work');

        const approvalSection =
            document.getElementById('review-work');

        const paymentSection =
            document.getElementById('record-payment');

        const reviewForm =
            document.getElementById('reviewForm');

        const reviewSection = reviewForm
            ? reviewForm.closest('section')
            : null;

        /* Freelancer Only Sections */

        const freelancerSections = [

            progressSection,

            deliverySection,

            document.getElementById('received-reviews')

        ].filter(Boolean);



        /* Client Only Sections */

        const clientSections = [

            approvalSection,

            paymentSection,

            reviewSection

        ].filter(Boolean);


        /* Identify Role Restricted Sections */

        freelancerSections.forEach(function (section) {

            section.dataset.nhManagementRole =
                'freelancer';

        });

        clientSections.forEach(function (section) {

            section.dataset.nhManagementRole =
                'client';

        });


        /* Change Current Preview Role */

        function setPreviewRole(role, updateUrl) {

            if (
                role !== 'client' &&
                role !== 'freelancer'
            ) {
                return;
            }


            /* Update Body Role Attribute */

            document.body.dataset.managementRole =
                role;


            /* Update Role Switch Buttons */

            roleButtons.forEach(function (button) {

                button.setAttribute(

                    'aria-pressed',

                    String(
                        button.dataset.previewRole === role
                    )

                );

            });


            /* Display Relevant Sections */

            freelancerSections.forEach(function (section) {

                section.hidden =
                    role !== 'freelancer';

            });

            clientSections.forEach(function (section) {

                section.hidden =
                    role !== 'client';

            });


            /* Update Workspace Information */

            if (role === 'client') {

                roleTitle.textContent =
                    'Client Workspace';

                roleDescription.textContent =
                    'Monitor project progress, review completed work, record payments and submit reviews.';

            } else {

                roleTitle.textContent =
                    'Freelancer Workspace';

                roleDescription.textContent =
                    'Manage assigned projects, update progress, submit completed work and view payment records.';

            }


            /* Update URL Without Reloading */

            if (updateUrl) {

                const url = new URL(
                    window.location.href
                );

                url.searchParams.set('role', role);


                /* Remove Hidden Section Anchor */

                if (url.hash) {

                    const target = document.getElementById(
                        url.hash.slice(1)
                    );

                    if (
                        target &&
                        target.closest(
                            '[data-nh-management-role][hidden]'
                        )
                    ) {

                        url.hash = '';

                    }

                }

                window.history.replaceState(
                    window.history.state,
                    '',
                    url
                );

            }

        }


        /* Role Switch Button Events */

        roleButtons.forEach(function (button) {

            button.addEventListener(

                'click',

                function () {

                    setPreviewRole(
                        button.dataset.previewRole,
                        true
                    );

                }

            );

        });


        /* Read Initial Role From URL */

        const parameters = new URLSearchParams(
            window.location.search
        );

        let initialRole = parameters.get('role');


        /* Determine Default Role */

        if (
            initialRole !== 'client' &&
            initialRole !== 'freelancer'
        ) {

            const target = document.getElementById(
                window.location.hash.slice(1)
            );

            const roleSection = target
                ? target.closest(
                    '[data-nh-management-role]'
                )
                : null;

            initialRole = roleSection
                ? roleSection.dataset.nhManagementRole
                : 'client';

        }



        /* Load Initial Workspace */

        setPreviewRole(initialRole, true);


        /* Scroll To Requested Section After Role Loads */

        function scrollToRequestedSection() {

            const sectionId =
                window.location.hash.slice(1);

            if (!sectionId) {
                return;
            }

            const targetSection =
                document.getElementById(sectionId);

            if (
                targetSection &&
                !targetSection.closest('[hidden]')
            ) {

                requestAnimationFrame(function () {

                    targetSection.scrollIntoView({

                        behavior: 'auto',

                        block: 'start'

                    });

                });

            }

        }

        if (document.readyState === 'complete') {

            scrollToRequestedSection();

        } else {

            window.addEventListener(
                'load',
                scrollToRequestedSection,
                { once: true }
            );

        }


    }


    if (document.readyState === 'loading') {

        document.addEventListener(

            'DOMContentLoaded',

            initializeManagementRoles

        );

    } else {

        initializeManagementRoles();

    }

})();


/* ========================================
   NEURALHIRE - REVIEW SYNCHRONIZATION
======================================== */

(function () {

    function initializeReviewSync() {

        const form = document.getElementById(
            'reviewForm'
        );

        const projectSelect = document.getElementById(
            'reviewProject'
        );

        const ratingInput = document.getElementById(
            'rating'
        );

        const commentInput = document.getElementById(
            'reviewComment'
        );

        const message = document.getElementById(
            'reviewMessage'
        );

        const receivedReviews = document.getElementById(
            'dynamicReceivedReviews'
        );


        /* Check Required Elements */

        if (
            !form ||
            !projectSelect ||
            !ratingInput ||
            !commentInput ||
            !message ||
            !receivedReviews
        ) {
            console.warn(
                'NeuralHire: Review synchronization elements are missing.'
            );

            return;
        }


        const submitButton = form.querySelector(
            'button[type="submit"]'
        );

        if (!submitButton) {
            return;
        }


        /* Temporary Preview Records */

        const approvedProjects = new Map();

        const submittedReviews = new Map();


        /* Reset Project Selection */

        const placeholder =
            document.createElement('option');

        placeholder.value = '';

        placeholder.textContent =
            'Select an approved project';

        projectSelect.replaceChildren(placeholder);

        projectSelect.required = true;


        /* Show Review Feedback */

        function showReviewMessage(text, type) {

            message.textContent = text;

            message.classList.add(
                'nh-review-message'
            );

            message.classList.remove(
                'is-success',
                'is-error'
            );

            message.classList.add(
                type === 'success'
                    ? 'is-success'
                    : 'is-error'
            );

            message.hidden = false;

        }


        /* Update Form Availability */

        function updateReviewAvailability() {

            const available =
                approvedProjects.size > 0;

            projectSelect.disabled = !available;

            ratingInput.disabled = !available;

            commentInput.disabled = !available;

            submitButton.disabled = !available;

        }


        /* Receive Approved Projects */

        document.addEventListener(

            'neuralhire:project-approved',

            function (event) {

                const project = event.detail;

                if (!project || !project.assignmentId) {
                    return;
                }

                const assignmentId =
                    String(project.assignmentId);


                /* Prevent Duplicate Options */

                if (
                    submittedReviews.has(assignmentId) ||
                    approvedProjects.has(assignmentId)
                ) {
                    return;
                }


                approvedProjects.set(

                    assignmentId,

                    {
                        assignmentId: assignmentId,

                        assignmentName:
                            project.assignmentName
                    }

                );


                /* Add Approved Project */

                const option =
                    document.createElement('option');

                option.value = assignmentId;

                option.textContent =
                    project.assignmentName;

                projectSelect.appendChild(option);

                projectSelect.value = assignmentId;

                message.hidden = true;

                updateReviewAvailability();

            }

        );


        /* Create Received Review Card */

        function displayReceivedReview(review) {

            const card =
                document.createElement('div');

            card.className =
                'activity-item nh-received-review';

            card.dataset.assignmentId =
                review.assignmentId;


            /* Project Name */

            const title =
                document.createElement('strong');

            title.className =
                'nh-received-review-title';

            title.textContent =
                review.assignmentName;


            /* Star Rating */

            const stars =
                document.createElement('div');

            stars.className =
                'nh-received-review-stars';

            stars.textContent =

                '★'.repeat(review.rating) +

                '☆'.repeat(5 - review.rating);

            stars.setAttribute(
                'aria-label',
                review.rating + ' out of 5 stars'
            );


            /* Review Comment */

            const comment =
                document.createElement('p');

            comment.className =
                'nh-received-review-comment';

            comment.textContent =
                review.comment;


            /* Review Date */

            const date =
                document.createElement('small');

            date.className =
                'nh-received-review-date';

            date.textContent =

                'Client review · ' +

                new Date(review.date)
                    .toLocaleDateString('en-GB');


            /* Add Review Content */

            card.append(
                title,
                stars,
                comment,
                date
            );


            /* Newest Review Appears First */

            receivedReviews.prepend(card);

        }


        /* Handle Review Submission */

        document.addEventListener(

            'submit',

            function (event) {

                if (event.target !== form) {
                    return;
                }

                event.preventDefault();

                /*
                 * Prevent the original preview
                 * handler from running.
                 */

                event.stopImmediatePropagation();


                /* Check Current Preview Role */

                if (
                    document.body.dataset.managementRole
                        !== 'client'
                ) {
                    return;
                }


                const assignmentId =
                    projectSelect.value;

                const project =
                    approvedProjects.get(assignmentId);

                const rating =
                    Number(ratingInput.value);

                const comment =
                    commentInput.value.trim();


                /* Prevent Duplicate Reviews */

                if (submittedReviews.has(assignmentId)) {

                    showReviewMessage(
                        'A review has already been submitted for this project.',
                        'error'
                    );

                    return;

                }


                /* Validate Project */

                if (!project) {

                    showReviewMessage(
                        'Please select an approved project.',
                        'error'
                    );

                    return;

                }


                /* Validate Rating */

                if (
                    !Number.isInteger(rating) ||
                    rating < 1 ||
                    rating > 5
                ) {

                    showReviewMessage(
                        'Please select a rating between 1 and 5.',
                        'error'
                    );

                    return;

                }


                /* Validate Comment */

                if (!comment) {

                    showReviewMessage(
                        'Please enter your review comment.',
                        'error'
                    );

                    return;

                }


                /* Create Temporary Review */

                const review = {

                    assignmentId: assignmentId,

                    assignmentName:
                        project.assignmentName,

                    rating: rating,

                    comment: comment,

                    date: new Date().toISOString()

                };


                submittedReviews.set(
                    assignmentId,
                    review
                );


                /* Display Freelancer Review */

                displayReceivedReview(review);


                /* Remove Reviewed Project */

                approvedProjects.delete(assignmentId);

                const selectedOption =
                    projectSelect.selectedOptions[0];

                if (selectedOption) {
                    selectedOption.remove();
                }


                /* Reset Form */

                projectSelect.value = '';

                ratingInput.value = '5';

                commentInput.value = '';

                updateReviewAvailability();


                /* Notify Other Preview Sections */

                document.dispatchEvent(

                    new CustomEvent(
                        'neuralhire:review-submitted',
                        {
                            detail: { ...review }
                        }
                    )

                );


                /* Success Message */

                showReviewMessage(

                    'Review submitted successfully in this preview. It is now available in the Freelancer Received Reviews section. No database record was changed.',

                    'success'

                );

            },

            true

        );


        /* Initial Form State */

        updateReviewAvailability();

    }


    if (document.readyState === 'loading') {

        document.addEventListener(

            'DOMContentLoaded',

            initializeReviewSync

        );

    } else {

        initializeReviewSync();

    }

})();


/* ========================================
   NEURALHIRE - FREELANCER REVISION FEEDBACK
======================================== */

(function () {

    function initializeRevisionFeedback() {

        const container = document.getElementById(
            'revisionFeedbackContainer'
        );

        if (!container) {
            return;
        }


        /* Temporary Revision Records */

        const revisionRecords = new Map();


        /* Display Revision Feedback */

        function displayRevisionFeedback() {

            container.replaceChildren();

            container.hidden =
                revisionRecords.size === 0;


            revisionRecords.forEach(function (record) {

                /* Revision Feedback Card */

                const card =
                    document.createElement('div');

                card.className =
                    'nh-revision-feedback-card';

                card.dataset.revisionState =
                    record.status;


                /* Status Heading */

                const heading =
                    document.createElement('h3');

                heading.className =
                    'nh-revision-feedback-heading';

                heading.textContent =

                    record.status === 'pending'

                        ? 'Resubmitted - Awaiting Approval'

                        : 'Revision Requested';


                /* Project Name */

                const projectName =
                    document.createElement('strong');

                projectName.className =
                    'nh-revision-project-name';

                projectName.textContent =
                    record.assignmentName;


                /* Feedback Label */

                const label =
                    document.createElement('p');

                label.className =
                    'nh-revision-feedback-label';

                label.textContent =
                    'Client Feedback';


                /* Client Feedback */

                const feedback =
                    document.createElement('p');

                feedback.className =
                    'nh-revision-feedback-text';

                feedback.textContent =
                    record.feedback;


                /* Instruction Message */

                const instruction =
                    document.createElement('p');

                instruction.className =
                    'nh-revision-instruction';

                instruction.textContent =

                    record.status === 'pending'

                        ? 'Your revised work is awaiting the client decision.'

                        : 'Complete the requested revisions before resubmitting your work.';


                /* Add Content To Card */

                card.append(

                    heading,

                    projectName,

                    label,

                    feedback,

                    instruction

                );


                /* Display Feedback Card */

                container.appendChild(card);

            });

        }


        /* Receive Client Revision Request */

        document.addEventListener(

            'neuralhire:revision-requested',

            function (event) {

                const revision = event.detail;

                if (
                    !revision ||
                    !revision.assignmentId
                ) {
                    return;
                }


                const assignmentId =
                    String(revision.assignmentId);


                /* Store Latest Client Feedback */

                revisionRecords.set(

                    assignmentId,

                    {

                        assignmentId: assignmentId,

                        assignmentName:
                            revision.assignmentName,

                        feedback:
                            revision.feedback,

                        status: 'revision'

                    }

                );


                displayRevisionFeedback();

            }

        );


        /* Freelancer Resubmits Revised Work */

        document.addEventListener(

            'neuralhire:work-submitted',

            function (event) {

                if (
                    event.defaultPrevented ||
                    !event.detail
                ) {
                    return;
                }


                const assignmentId =
                    String(event.detail.assignmentId);

                const record =
                    revisionRecords.get(assignmentId);


                if (!record) {
                    return;
                }


                /* Keep Feedback Until Approval */

                record.status = 'pending';

                displayRevisionFeedback();

            }

        );


        /* Client Approves Completed Work */

        document.addEventListener(

            'neuralhire:project-approved',

            function (event) {

                if (!event.detail) {
                    return;
                }


                const assignmentId =
                    String(event.detail.assignmentId);


                /* Remove Resolved Revision Request */

                revisionRecords.delete(
                    assignmentId
                );


                displayRevisionFeedback();

            }

        );


        /* Initial Display */

        displayRevisionFeedback();

    }


    if (document.readyState === 'loading') {

        document.addEventListener(

            'DOMContentLoaded',

            initializeRevisionFeedback

        );

    } else {

        initializeRevisionFeedback();

    }

})();


/* ========================================
   NEURALHIRE - DYNAMIC MANAGEMENT STATISTICS
======================================== */

(function () {

    function initializeManagementStatistics() {

        const activeCount = document.getElementById(
            'activeAssignmentsCount'
        );

        const completedCount = document.getElementById(
            'completedAssignmentsCount'
        );

        const completedPayments = document.getElementById(
            'completedPaymentsTotal'
        );

        const recordedPayments = document.getElementById(
            'recordedPaymentsTotal'
        );

        const averageRating = document.getElementById(
            'averageReviewRating'
        );


        /* Check Required Statistic Elements */

        if (
            !activeCount ||
            !completedCount ||
            !completedPayments ||
            !recordedPayments ||
            !averageRating
        ) {

            console.warn(
                'NeuralHire: Management statistics elements are missing.'
            );

            return;

        }


        /* Format Currency */

        function formatCurrency(amount) {

            return new Intl.NumberFormat('en-US', {

                style: 'currency',

                currency: 'USD',

                minimumFractionDigits: 0,

                maximumFractionDigits: 2

            }).format(amount);

        }


        /* ========================================
           ASSIGNMENT STATISTICS
        ======================================== */

        function updateAssignmentStatistics() {

            const statuses = document.querySelectorAll(

                '#assignments [id^="assignmentStatus-"], ' +

                '#newProjectAssignments [data-nh-awarded-assignment-status]'

            );

            if (!statuses.length) {

                console.warn(
                    'NeuralHire: Assignment status elements are missing.'
                );

                return;

            }


            let active = 0;

            let completed = 0;


            statuses.forEach(function (status) {

                const state =
                    status.dataset.nhState;

                const label =
                    status.textContent
                        .trim()
                        .toLowerCase();


                if (

                    state === 'approved' ||

                    (!state && label === 'completed')

                ) {

                    completed++;

                } else {

                    active++;

                }

            });


            /* Update Statistics Cards */

            activeCount.textContent = active;

            completedCount.textContent = completed;

        }


        /* ========================================
           PAYMENT STATISTICS
        ======================================== */

        function updatePaymentStatistics() {

            const table = document.querySelector(
                '[data-nh-payment-table]'
            );

            if (!table || !table.tBodies.length) {

                console.warn(
                    'NeuralHire: Payment table is missing.'
                );

                return;

            }


            let completedTotal = 0;

            let recordedTotal = 0;


            const rows = Array.from(
                table.tBodies[0].rows
            );


            rows.forEach(function (row) {

                if (row.cells.length !== 4) {
                    return;
                }


                /* Read Payment Amount */

                const amountText =
                    row.cells[2].textContent
                        .trim()
                        .replace(/[$,]/g, '');

                if (!amountText) {
                    return;
                }

                const amount = Number(amountText);


                if (
                    !Number.isFinite(amount) ||
                    amount < 0
                ) {
                    return;
                }


                /* Read Payment Status */

                const paymentStatus =
                    row.cells[3].textContent
                        .trim()
                        .toLowerCase();


                /* Completed or Verified Payments */

                if (

                    paymentStatus === 'completed' ||

                    paymentStatus === 'verified' ||

                    paymentStatus === 'paid'

                ) {

                    completedTotal += amount;

                }


                /* Recorded but Unverified Payments */

                else if (

                    paymentStatus.startsWith('recorded')

                ) {

                    recordedTotal += amount;

                }

            });


            /* Update Payment Statistics */

            completedPayments.textContent =
                formatCurrency(completedTotal);


            recordedPayments.textContent =

                'Recorded - Unverified: ' +

                formatCurrency(recordedTotal);

        }


        /* ========================================
           REVIEW STATISTICS
        ======================================== */

        function updateReviewStatistics() {

            const reviewStars =
                document.querySelectorAll(

                    '#received-reviews .review-stars, ' +

                    '#received-reviews .nh-received-review-stars'

                );


            let totalRating = 0;

            let reviewCount = 0;


            reviewStars.forEach(function (stars) {

                const rating = (

                    stars.textContent.match(/★/g) || []

                ).length;


                if (rating >= 1 && rating <= 5) {

                    totalRating += rating;

                    reviewCount++;

                }

            });


            /* Calculate Average Rating */

            if (reviewCount === 0) {

                averageRating.textContent =
                    'No ratings';

                return;

            }


            const average =
                totalRating / reviewCount;


            averageRating.textContent =

                average.toFixed(1) + ' / 5';

        }


        /* ========================================
           UPDATE ALL STATISTICS
        ======================================== */

        function updateAllStatistics() {

            updateAssignmentStatistics();

            updatePaymentStatistics();

            updateReviewStatistics();

        }


        /* Project Delivery Event */

        document.addEventListener(

            'neuralhire:work-submitted',

            function (event) {

                if (!event.defaultPrevented) {

                    updateAssignmentStatistics();

                }

            }

        );


        /* Project Revision Event */

        document.addEventListener(

            'neuralhire:revision-requested',

            updateAssignmentStatistics

        );


        /* Project Approval Event */

        document.addEventListener(

            'neuralhire:project-approved',

            updateAssignmentStatistics

        );


        /* Payment Recording Event */

        document.addEventListener(

            'neuralhire:payment-recorded',

            updatePaymentStatistics

        );


        /* Review Submission Event */

        document.addEventListener(

            'neuralhire:review-submitted',

            updateReviewStatistics

        );

        /* Newly Created Assignment Updates */

        window.addEventListener(

            'neuralhire:preview-assignments-changed',

            updateAllStatistics

        );

        /* Initial Statistics Calculation */

        updateAllStatistics();

    }


    if (document.readyState === 'loading') {

        document.addEventListener(

            'DOMContentLoaded',

            initializeManagementStatistics

        );

    } else {

        initializeManagementStatistics();

    }

})();
