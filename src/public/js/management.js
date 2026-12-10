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
            const status = completed ? 'Completed' : isActive(a) && progress === 100
                ? 'Ready for Approval' : isActive(a) && progress > 0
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

            // Reaching 100% does not complete the project; the owner confirms it.
            if (isClient && !completed && progress === 100 && statusKey(a.ProjectStatus || a.Status) === 'assigned') {
                const button = element('button', 'Mark as Completed', 'primary-btn');
                button.type = 'button';
                button.style.marginTop = '12px';
                button.addEventListener('click', async () => {
                    if (!window.confirm('Confirm that you have accepted the completed work?')) return;
                    button.disabled = true;
                    try {
                        await request(`/api/assignments/${encodeURIComponent(a.AssignmentID)}/complete`, {
                            method: 'PATCH'
                        });
                        await refresh();
                        message('assignmentMessage', 'Assignment completed successfully.');
                    } catch (err) {
                        message('assignmentMessage', err.message, true);
                        button.disabled = false;
                    }
                });
                card.append(button);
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

        if (!state.payments.length) paymentRowMessage('No payment records yet.');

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
        $('paymentMethod').value = existing ? existing.PaymentMethod || '' : a ? 'Simulated' : '';
        $('paymentDate').value = existing ? String(existing.PaymentDate || '').slice(0, 10) : '';
        $('paymentReference').value = existing ? existing.TransactionReference || '' : '';
        $('recordPaymentBtn').disabled = !eligible;
    }

    function updateReviewSelection() {
        const select = $('reviewProject');
        const a = state.assignments.find(a => String(a.AssignmentID) === select.value);
        const reviewed = a && state.reviews.some(r =>
            String(r.AssignmentID) === select.value && String(r.ReviewerID) === userId);
        $('submitReviewBtn').disabled =
            !(state.assignmentsReady && state.reviewsReady && a && isCompleted(a) && !reviewed);
    }

    function updateProgressSelection() {
        if (isClient) return;
        const a = state.assignments.find(a => String(a.AssignmentID) === $('assignmentId').value);
        const eligible = state.assignmentsReady && a && isActive(a) && progressOf(a) !== null &&
            statusKey(a.ProjectStatus || a.Status) === 'assigned';
        $('progress').disabled = !eligible;
        $('progress').value = eligible ? progressOf(a) : '';
        $('saveProgressBtn').disabled = !eligible;
    }

    function updateForms() {
        if (!isClient) {
            const active = state.assignments.filter(a => isActive(a) && progressOf(a) !== null &&
                statusKey(a.ProjectStatus || a.Status) === 'assigned');
            fillSelect($('assignmentId'), active,
                active.length ? 'Choose an assignment' : 'No active assignments available', state.assignmentsReady);
            updateProgressSelection();
        }
        const completed = state.assignments.filter(isCompleted);
        if (isClient) {
            const ready = state.assignmentsReady && state.paymentsReady;
            fillSelect($('paymentAssignment'), ready ? completed : [],
                !ready ? 'Payment data unavailable' : completed.length ? 'Select a completed project' : 'No completed projects',
                ready);
            updatePaymentSelection();
        }

        const unreviewed = completed.filter(a => !state.reviews.some(r =>
            String(r.AssignmentID) === String(a.AssignmentID) && String(r.ReviewerID) === userId));
        const ready = state.assignmentsReady && state.reviewsReady;
        fillSelect($('reviewProject'), ready ? unreviewed : [],
            !ready ? 'Review data unavailable' : unreviewed.length ? 'Select a completed project' : 'No completed projects awaiting your review',
            ready);
        updateReviewSelection();
    }

    // Each module can load independently. Missing payment/review APIs do not
    // stop assignments from appearing.
    async function refresh() {
        state.assignmentsReady = state.paymentsReady = state.reviewsReady = false;
        if (isClient) $('recordPaymentBtn').disabled = true;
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
                    renderPayments();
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
        updateForms();
    }

    if (isClient) {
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
                    body: JSON.stringify({ assignmentId })
                });
                await refresh();
                message('paymentRecordMessage', 'Simulated payment recorded successfully.');
            } catch (err) {
                message('paymentRecordMessage', err.message, true);
                updatePaymentSelection();
            }
        });
    }

    if (!isClient) {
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
                    ? 'Progress saved. Ready for client approval.' : `Progress saved: ${progress}%.`);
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
