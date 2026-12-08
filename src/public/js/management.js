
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
