'use strict';

// Live management page: all records are retrieved from the server.
// The signed-in role is rendered by EJS; the API must still enforce permissions.
document.addEventListener('DOMContentLoaded', () => {
    const $ = id => document.getElementById(id);
    const workspace = $('managementWorkspace');
    if (!workspace) return;

    const role = workspace.dataset.role;
    const userId = workspace.dataset.userId;
    if (!['client', 'freelancer'].includes(role) || !userId) return;

    const isClient = role === 'client';
    const state = {
        assignments: [], payments: [], reviews: [],
        assignmentsReady: false, paymentsReady: false, reviewsReady: false
    };

    // Matches the USD display used in the original management page.
    const money = value => value == null || !Number.isFinite(Number(value))
        ? '—'
        : new Intl.NumberFormat('en-US', {
            style: 'currency', currency: 'USD'
        }).format(Number(value));

    const statusKey = value => String(value || '').trim().toLowerCase();
    const isCompleted = a => Boolean(a.CompletedAt);
    // Only successful payments count toward review eligibility.
    const cents = value => Math.round(Number(value) * 100);
    function isFullyPaid(a) {
        const agreed = cents(a.AgreedAmount);
        if (!Number.isSafeInteger(agreed) || agreed <= 0) return false;
        const paid = state.payments
            .filter(p => String(p.AssignmentID) === String(a.AssignmentID)
                && statusKey(p.PaymentStatus) === 'completed')
            .reduce((sum, p) => sum + cents(p.Amount), 0);
        return Number.isSafeInteger(paid) && paid >= agreed;
    }
    const progressOf = a => {
        if (isCompleted(a)) return 100;
        if (a.ProgressPercent == null) return null;
        const n = Number(a.ProgressPercent);
        return Number.isInteger(n) && n >= 0 && n <= 100 ? n : null;
    };
    const isActive = a => !isCompleted(a) &&
        ['assigned', 'in progress', 'submitted'].includes(statusKey(a.Status || a.ProjectStatus));

    function element(tag, text, className) {
        const el = document.createElement(tag);
        if (text !== undefined) el.textContent = String(text);
        if (className) el.className = className;
        return el;
    }

    function message(id, text, error = false) {
        const el = $(id);
        if (!el) return;
        el.textContent = text;
        el.classList.toggle('is-error', error);
        el.classList.toggle('is-success', !error && Boolean(text));
    }

    async function request(url, options = {}) {
        const res = await fetch(url, {
            credentials: 'same-origin',
            cache: 'no-store',
            ...options
        });

        if (res.redirected || res.status === 401) {
            throw new Error('Please sign in again to continue.');
        }

        if (!res.headers.get('content-type')?.includes('application/json')) {
            console.error('Unexpected API response:', res.status, res.url);
            throw new Error(`API returned a non-JSON response (HTTP ${res.status}). Check ${url}.`);
        }

        const result = await res.json();
        if (!res.ok || result.success === false) {
            throw new Error(result.error || `Request failed (HTTP ${res.status}).`);
        }
        return result.data;
    }

    async function readList(url) {
        const data = await request(url);
        if (!Array.isArray(data)) throw new Error('Unexpected API data format.');
        return data;
    }

    function renderAssignments() {
        const list = $('assignmentsList');
        list.replaceChildren();

        if (!state.assignments.length) {
            list.append(element('p', 'No project assignments yet.'));
        }

        for (const a of state.assignments) {
            const card = element('div', undefined, 'assignment-card');
            const heading = element('div', undefined, 'assignment-heading');
            const details = element('div');

            details.append(
                element('h3', a.ProjectTitle || 'Untitled project'),
                element('p', `Freelancer: ${a.FreelancerName || '—'}`),
                element('p', `Client: ${a.ClientName || '—'}`),
                element('p', `Agreed amount: ${money(a.AgreedAmount)}`)
            );

            const completed = isCompleted(a);
            const progress = progressOf(a);
            const status = completed ? 'Completed' : a.SubmittedAt ? 'Awaiting Approval' : a.RevisionFeedback ? 'Revision Requested' : isActive(a) && progress === 100
                ? 'Ready for Delivery' : isActive(a) && progress > 0
                ? 'In Progress' : (a.Status || a.ProjectStatus || 'Assigned');
            const badge = element('span', status,
                'status ' + (completed ? 'completed' : isActive(a) ? 'in-progress' : 'pending'));
            badge.id = `assignmentStatus-${a.AssignmentID}`;
            heading.append(details, badge);
            card.append(heading);

            const progressLabel = element('div', undefined, 'progress-label');
            const progressValue = element('span', progress === null ? 'Unavailable' : `${progress}%`);
            progressValue.id = `progressValue-${a.AssignmentID}`;
            progressLabel.append(element('span', 'Project Progress'), progressValue);
            card.append(progressLabel);
            if (progress !== null) {
                const bar = element('progress', undefined, 'assignment-progress');
                bar.id = `progressBar-${a.AssignmentID}`;
                bar.max = 100;
                bar.value = progress;
                bar.setAttribute('aria-label', 'Project progress');
                card.append(bar);
            }

            if (a.RevisionFeedback && !completed) card.append(element('p', `Revision feedback: ${a.RevisionFeedback}`));
            if (a.SubmittedAt && a.DeliveryLink) {
                try {
                    const url = new URL(a.DeliveryLink);
                    if (url.protocol === 'https:' && !url.username && !url.password) {
                        const link = element('a', 'View submitted work', 'nh-approval-attachment');
                        link.href = url.href; link.target = '_blank'; link.rel = 'noopener noreferrer';
                        card.append(link);
                    }
                } catch { /* Invalid legacy link: do not render a clickable URL. */ }
            }
            list.append(card);
        }

        $('activeAssignmentsCount').textContent = state.assignments.filter(isActive).length;
        $('completedAssignmentsCount').textContent = state.assignments.filter(isCompleted).length;
    }

    function paymentRowMessage(text) {
        const row = element('tr');
        const cell = element('td', text);
        cell.colSpan = 4;
        row.append(cell);
        $('paymentRecordsBody').replaceChildren(row);
    }

    function renderPayments() {
        const body = $('paymentRecordsBody');
        body.replaceChildren();

        

        for (const p of state.payments) {
            const row = element('tr');
            const status = statusKey(p.PaymentStatus);
            const simulated = statusKey(p.PaymentMethod) === 'simulated' ||
                String(p.TransactionReference || '').startsWith('SIM-');
            const badge = element('span',
                `${p.PaymentStatus || 'Unknown'}${simulated ? ' (simulated)' : ''}`,
                'status ' + (['completed', 'paid'].includes(status) ? 'completed' : 'pending'));
            const cell = element('td');
            cell.append(badge);
            row.append(
                element('td', p.PaymentID),
                element('td', p.ProjectTitle || '—'),
                element('td', money(p.Amount)),
                cell
            );
            body.append(row);
        }
        if (state.assignmentsReady) {
            for (const a of state.assignments.filter(isCompleted)) {
                if (state.payments.some(p => String(p.AssignmentID) === String(a.AssignmentID))) continue;
                const row = element('tr');
                const cell = element('td');
                cell.append(element('span', 'Pending — not recorded', 'status pending'));
                row.append(element('td', '—'), element('td', a.ProjectTitle || '—'), element('td', money(a.AgreedAmount)), cell);
                body.append(row);
            }
        }
        if (!body.rows.length) paymentRowMessage('No payment records yet.');
        const total = state.payments
            .filter(p => ['completed', 'paid'].includes(statusKey(p.PaymentStatus)))
            .reduce((sum, p) => sum + Number(p.Amount), 0);
        $('completedPaymentsTotal').textContent = money(total);
    }

    function renderReviews() {
        const list = $('dynamicReceivedReviews');
        list.replaceChildren();
        const received = state.reviews.filter(r => String(r.RevieweeID) === userId);

        if (!received.length) list.append(element('p', 'No reviews received yet.'));
        for (const r of received) {
            const item = element('div', undefined, 'activity-item');
            const rating = Math.max(0, Math.min(5, Math.trunc(Number(r.Rating) || 0)));
            item.append(
                element('h3', r.ProjectTitle || 'Project review'),
                element('p', '★'.repeat(rating) + '☆'.repeat(5 - rating), 'review-stars'),
                element('p', `From: ${r.ReviewerName || '—'}`),
                element('p', r.Comment || '')
            );
            list.append(item);
        }
        const ratings = received.map(r => Number(r.Rating)).filter(n => n >= 1 && n <= 5);
        $('averageReviewRating').textContent = ratings.length
            ? `${(ratings.reduce((sum, n) => sum + n, 0) / ratings.length).toFixed(1)} / 5`
            : 'No ratings';
    }

    function fillSelect(select, records, placeholder, ready) {
        if (!select) return;
        const previous = select.value;
        const option = new Option(placeholder, '');
        select.replaceChildren(option);
        for (const a of records) {
            select.add(new Option(a.ProjectTitle || `Assignment ${a.AssignmentID}`, String(a.AssignmentID)));
        }
        if (records.some(a => String(a.AssignmentID) === previous)) select.value = previous;
        select.disabled = !ready || !records.length;
    }

    function updatePaymentSelection() {
        if (!isClient) return;
        const select = $('paymentAssignment');
        const a = state.assignments.find(a => String(a.AssignmentID) === select.value);
        const existing = a && state.payments.find(p => String(p.AssignmentID) === select.value);
        const eligible = state.assignmentsReady && state.paymentsReady && a && isCompleted(a) && !existing;
        $('paymentSummary').hidden = !a;
        $('agreedPaymentAmount').textContent = a ? money(a.AgreedAmount) : '—';
        $('currentPaymentStatus').textContent = existing ? existing.PaymentStatus : 'Pending';
        $('currentPaymentStatus').dataset.state = existing ? 'recorded' : 'pending';
        $('paymentAmount').value = a ? Number(a.AgreedAmount).toFixed(2) : '';
        const now = new Date();
        const today = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0,10);
        $('paymentDate').max = today;
        $('paymentMethod').value = existing ? existing.DemoPaymentMethod || 'Simulated' : '';
        $('paymentDate').value = existing ? String(existing.PaymentDate || '').slice(0, 10) : eligible ? today : '';
        $('paymentReference').value = existing ? existing.TransactionReference || '' : '';
        $('paymentReceiptLink').value = existing ? existing.ReceiptLink || '' : '';
        for (const id of ['paymentMethod','paymentDate','paymentReference','paymentReceiptLink']) $(id).disabled = !eligible;
        $('recordPaymentBtn').disabled = !eligible;
    }

    function updateReviewSelection() {
        const select = $('reviewProject');
        const a = state.assignments.find(a => String(a.AssignmentID) === select.value);
        const reviewed = a && state.reviews.some(r =>
            (String(r.AssignmentID) === select.value || (r.AssignmentID == null && String(r.ProjectID) === String(a.ProjectID))) && String(r.ReviewerID) === userId);
        $('submitReviewBtn').disabled =
            !(state.assignmentsReady && state.paymentsReady && state.reviewsReady && a && isCompleted(a) && isFullyPaid(a) && !reviewed);
    }

    function updateProgressSelection() {
        if (isClient) return;
        const a = state.assignments.find(a => String(a.AssignmentID) === $('assignmentId').value);
        const eligible = state.assignmentsReady && a && isActive(a) && !a.SubmittedAt && progressOf(a) !== null &&
            statusKey(a.ProjectStatus || a.Status) === 'assigned';
        $('progress').disabled = !eligible;
        $('progress').value = eligible ? progressOf(a) : '';
        $('saveProgressBtn').disabled = !eligible;
    }

    function updateDeliverySelection() {
        if (isClient) return;
        const a = state.assignments.find(a => String(a.AssignmentID) === $('deliveryAssignment').value);
        const eligible = state.assignmentsReady && a && isActive(a) && !a.SubmittedAt && progressOf(a) === 100;
        $('submitWorkBtn').disabled = !eligible;
        $('deliveryLink').disabled = $('completionNotes').disabled = !eligible;
        $('revisionFeedbackContainer').hidden = !a?.RevisionFeedback;
        $('revisionFeedbackContainer').textContent = a?.RevisionFeedback ? `Revision requested: ${a.RevisionFeedback}` : '';
    }
    function updateApprovalSelection() {
        if (!isClient) return;
        const a = state.assignments.find(a => String(a.AssignmentID) === $('approvalAssignment').value);
        const eligible = state.assignmentsReady && a && !isCompleted(a) && Boolean(a.SubmittedAt);
        $('approvalDetails').hidden = !eligible;
        $('approvalFeedback').disabled = $('requestRevisionBtn').disabled = $('approveProjectBtn').disabled = !eligible;
        $('approvalFeedback').value = '';
        $('approvalProjectName').textContent = eligible ? a.ProjectTitle : '';
        $('approvalCompletionNotes').textContent = eligible ? a.CompletionNotes : '';
        $('approvalDeliveryLink').removeAttribute('href');
        if (eligible) {
            try { const url = new URL(a.DeliveryLink); if (url.protocol === 'https:' && !url.username && !url.password) $('approvalDeliveryLink').href = url.href; } catch {}
        }
    }

    function updateForms() {
        if (!isClient) {
            const active = state.assignments.filter(a => isActive(a) && !a.SubmittedAt && progressOf(a) !== null &&
                statusKey(a.ProjectStatus || a.Status) === 'assigned');
            fillSelect($('assignmentId'), active,
                active.length ? 'Choose an assignment' : 'No active assignments available', state.assignmentsReady);
            updateProgressSelection();
            const deliverable = active.filter(a => progressOf(a) === 100);
            fillSelect($('deliveryAssignment'), deliverable, deliverable.length ? 'Select a project assignment' : 'No projects ready for delivery', state.assignmentsReady);
            updateDeliverySelection();
        }
        const completed = state.assignments.filter(isCompleted);
        if (isClient) {
            const submitted = state.assignments.filter(a => !isCompleted(a) && a.SubmittedAt);
            fillSelect($('approvalAssignment'), submitted, submitted.length ? 'Select a submitted project' : 'No work awaiting approval', state.assignmentsReady);
            updateApprovalSelection();
            const ready = state.assignmentsReady && state.paymentsReady;
            fillSelect($('paymentAssignment'), ready ? completed : [],
                !ready ? 'Payment data unavailable' : completed.length ? 'Select a completed project' : 'No completed projects',
                ready);
            updatePaymentSelection();
        }

        const unreviewed = completed.filter(a => isFullyPaid(a) && !state.reviews.some(r =>
            (String(r.AssignmentID) === String(a.AssignmentID) || (r.AssignmentID == null && String(r.ProjectID) === String(a.ProjectID))) && String(r.ReviewerID) === userId));
        const ready = state.assignmentsReady && state.paymentsReady && state.reviewsReady;
        fillSelect($('reviewProject'), ready ? unreviewed : [],
            !ready ? 'Review data unavailable — check assignments, payments and reviews' : unreviewed.length ? 'Select a fully paid project' : 'No fully paid projects awaiting your review',
            ready);
        updateReviewSelection();
    }

    // Each module can load independently. Missing payment/review APIs do not
    // stop assignments from appearing.
    async function refresh() {
        state.assignmentsReady = state.paymentsReady = state.reviewsReady = false;
        if (isClient) { $('recordPaymentBtn').disabled = true; $('approveProjectBtn').disabled = $('requestRevisionBtn').disabled = true; } else { $('submitWorkBtn').disabled = true; }
        $('submitReviewBtn').disabled = true;
        if (!isClient) $('saveProgressBtn').disabled = true;

        await Promise.all([
            (async () => {
                try {
                    state.assignments = await readList('/api/assignments/my-assignments');
                    renderAssignments();
                    state.assignmentsReady = true;
                } catch (err) {
                    state.assignments = [];
                    $('assignmentsList').replaceChildren(element('p', err.message));
                    $('activeAssignmentsCount').textContent = '—';
                    $('completedAssignmentsCount').textContent = '—';
                }
            })(),
            (async () => {
                try {
                    state.payments = await readList('/api/payments/my-payments');
                    state.paymentsReady = true;
                } catch (err) {
                    state.payments = [];
                    paymentRowMessage(err.message);
                    $('completedPaymentsTotal').textContent = '—';
                }
            })(),
            (async () => {
                try {
                    state.reviews = await readList('/api/reviews/my-reviews');
                    renderReviews();
                    state.reviewsReady = true;
                } catch (err) {
                    state.reviews = [];
                    $('dynamicReceivedReviews').replaceChildren(element('p', err.message));
                    $('averageReviewRating').textContent = '—';
                }
            })()
        ]);
        if (state.paymentsReady) renderPayments();
        updateForms();
    }

    if (isClient) {
        $('approvalAssignment').addEventListener('change', updateApprovalSelection);
        async function approveOrRevise(revise) {
            const id = $('approvalAssignment').value;
            const feedback = $('approvalFeedback').value.trim();
            if (!id) return;
            if (revise && !feedback) { message('approvalMessage', 'Enter revision feedback.', true); return; }
            if (!revise && !window.confirm('Approve the submitted work and complete this project?')) return;
            $('approveProjectBtn').disabled = $('requestRevisionBtn').disabled = true;
            try {
                await request(`/api/assignments/${encodeURIComponent(id)}/${revise ? 'revision' : 'complete'}`, {
                    method: 'PATCH', headers: {'Content-Type':'application/json'}, body: JSON.stringify({ feedback })
                });
                await refresh();
                message('approvalMessage', revise ? 'Revision requested.' : 'Project approved. You can now record payment.');
            } catch (err) { message('approvalMessage', err.message, true); updateApprovalSelection(); }
        }
        $('approveProjectBtn').addEventListener('click', () => approveOrRevise(false));
        $('requestRevisionBtn').addEventListener('click', () => approveOrRevise(true));
        $('paymentAssignment').addEventListener('change', updatePaymentSelection);
        $('paymentRecordForm').addEventListener('submit', async event => {
            event.preventDefault();
            if ($('recordPaymentBtn').disabled) return;
            const assignmentId = Number($('paymentAssignment').value);
            if (!window.confirm('Record a simulated payment? No real money will be transferred.')) return;
            $('recordPaymentBtn').disabled = true;
            try {
                await request('/api/payments', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ assignmentId, paymentMethod: $('paymentMethod').value, paymentDate: $('paymentDate').value, transactionReference: $('paymentReference').value.trim(), receiptLink: $('paymentReceiptLink').value.trim() })
                });
                await refresh();
                message('paymentRecordMessage', 'Simulated payment recorded successfully.');
            } catch (err) {
                message('paymentRecordMessage', err.message, true);
                $('recordPaymentBtn').disabled = false;
            }
        });
    }

    if (!isClient) {
        $('deliveryAssignment').addEventListener('change', updateDeliverySelection);
        $('workSubmissionForm').addEventListener('submit', async event => {
            event.preventDefault();
            if ($('submitWorkBtn').disabled) return;
            const id = $('deliveryAssignment').value;
            $('submitWorkBtn').disabled = true;
            try {
                await request(`/api/assignments/${encodeURIComponent(id)}/delivery`, {
                    method: 'POST', headers: {'Content-Type':'application/json'},
                    body: JSON.stringify({ deliveryLink: $('deliveryLink').value.trim(), completionNotes: $('completionNotes').value.trim() })
                });
                $('workSubmissionForm').reset();
                await refresh();
                message('workSubmissionMessage', 'Work submitted successfully. Awaiting client approval.');
            } catch (err) { message('workSubmissionMessage', err.message, true); updateDeliverySelection(); }
        });
        $('assignmentId').addEventListener('change', updateProgressSelection);
        $('assignmentForm').addEventListener('submit', async event => {
            event.preventDefault();
            if ($('saveProgressBtn').disabled) return;
            const id = $('assignmentId').value;
            const raw = $('progress').value;
            const progress = Number(raw);
            if (raw === '' || !Number.isInteger(progress) || progress < 0 || progress > 100) {
                message('nhProgressMessage', 'Enter a whole number between 0 and 100.', true);
                return;
            }
            $('saveProgressBtn').disabled = true;
            try {
                await request(`/api/assignments/${encodeURIComponent(id)}/progress`, {
                    method: 'PATCH',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ progress })
                });
                await refresh();
                message('nhProgressMessage', progress === 100
                    ? 'Progress saved. Submit completed work below.' : `Progress saved: ${progress}%.`);
            } catch (err) {
                message('nhProgressMessage', err.message, true);
                updateProgressSelection();
            }
        });
    }

    $('reviewProject').addEventListener('change', updateReviewSelection);
    $('reviewForm').addEventListener('submit', async event => {
        event.preventDefault();
        if ($('submitReviewBtn').disabled) return;
        const data = {
            assignmentId: Number($('reviewProject').value),
            rating: Number($('rating').value),
            comment: $('reviewComment').value.trim()
        };
        if (!data.comment) {
            message('reviewMessage', 'Please enter feedback.', true);
            return;
        }
        $('submitReviewBtn').disabled = true;
        try {
            await request('/api/reviews', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            $('reviewForm').reset();
            await refresh();
            message('reviewMessage', 'Review submitted successfully.');
        } catch (err) {
            message('reviewMessage', err.message, true);
            updateReviewSelection();
        }
    });

    refresh();
});
