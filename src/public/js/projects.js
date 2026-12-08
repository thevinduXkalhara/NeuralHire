
document.addEventListener('DOMContentLoaded', () => {

    const projectForm = document.getElementById('projectForm');
    const proposalForm = document.getElementById('proposalForm');

    const projectMessage = document.getElementById('projectMessage');
    const proposalMessage = document.getElementById('proposalMessage');

    const selectedProject = document.getElementById('selectedProject');

    // Automatically select a project for proposal submission

    const applyButtons = document.querySelectorAll('.apply-btn');

    applyButtons.forEach(button => {

        button.addEventListener('click', () => {

            selectedProject.value = button.dataset.projectId;

            proposalMessage.textContent = '';

        });

    });

    // Project submission preview

    projectForm.addEventListener('submit', event => {

        event.preventDefault();

        const projectTitle = document
            .getElementById('projectTitle')
            .value.trim();

        projectMessage.textContent =
            'Project preview completed for "' +
            projectTitle +
            '". No record has been saved to the database.';

    });

    // Proposal submission preview

    proposalForm.addEventListener('submit', event => {

        event.preventDefault();

        const projectName =
            selectedProject.options[
                selectedProject.selectedIndex
            ].textContent.trim();

        proposalMessage.textContent =
            'Proposal preview completed for "' +
            projectName +
            '". No record has been saved to the database.';

    });

    // Enable buttons after JavaScript handlers are ready

    projectForm.querySelector(
        'button[type="submit"]'
    ).disabled = false;

    proposalForm.querySelector(
        'button[type="submit"]'
    ).disabled = false;

});
