
/* ========================================
   NEURALHIRE - PROFILE MANAGEMENT
======================================== */

(function () {

    /* Profile Dropdown */

    document.querySelectorAll('.nh-profile-menu')
        .forEach(function (menu) {

            const avatar = menu.querySelector('summary');

            menu.addEventListener(
                'pointerenter',
                function (event) {

                    if (event.pointerType === 'mouse') {
                        menu.open = true;
                    }

                }
            );

            menu.addEventListener(
                'pointerleave',
                function (event) {

                    if (
                        event.pointerType === 'mouse' &&
                        !menu.contains(document.activeElement)
                    ) {
                        menu.open = false;
                    }

                }
            );

            document.addEventListener(
                'click',
                function (event) {

                    if (!menu.contains(event.target)) {
                        menu.open = false;
                    }

                }
            );

            menu.addEventListener(
                'keydown',
                function (event) {

                    if (event.key === 'Escape') {

                        menu.open = false;
                        avatar.focus();

                    }

                }
            );

            menu.addEventListener(
                'focusout',
                function (event) {

                    if (!menu.contains(event.relatedTarget)) {
                        menu.open = false;
                    }

                }
            );

        });


    /* Find Profile Workspace */

    const workspace = document.getElementById(
        'profileWorkspace'
    );

    if (!workspace) {
        return;
    }

    const role = workspace.dataset.profileRole;

    if (!['client', 'freelancer'].includes(role)) {
        return;
    }

    const form = document.getElementById(
        'editProfileForm'
    );

    const details = document.getElementById(
        'profileDetails'
    );

    const editButton = document.getElementById(
        'editProfileBtn'
    );

    const cancelButton = document.getElementById(
        'cancelProfileBtn'
    );

    const displayName = document.getElementById(
        'profileDisplayName'
    );

    const avatar = document.getElementById(
        'profileAvatar'
    );

    const message = document.getElementById(
        'profileMessage'
    );


    /* Separate Preview Storage For Each Role */

    const storageKey =
        'neuralhire-preview-profile-' + role;

    let profile = Object.fromEntries(
        new FormData(form).entries()
    );


    /* Load Existing Preview Details */

    try {

        const savedProfile = JSON.parse(
            sessionStorage.getItem(storageKey)
        );

        if (savedProfile) {

            Object.keys(profile).forEach(function (key) {

                if (typeof savedProfile[key] === 'string') {

                    profile[key] = savedProfile[key];

                }

            });

        }

    } catch (error) {

        console.warn('Preview profile could not be loaded.');

    }


    /* Display Profile Details */

    function displayProfile() {

        document.querySelectorAll('[data-profile-value]')
            .forEach(function (element) {

                const key = element.dataset.profileValue;

                element.textContent =
                    profile[key] || 'Not provided';

            });

        displayName.textContent = profile.fullName;

        avatar.textContent =
            profile.fullName.charAt(0).toUpperCase();

    }


    /* Enter Edit Mode */

    editButton.addEventListener('click', function () {

        Object.keys(profile).forEach(function (key) {

            const field = form.elements.namedItem(key);

            if (field) {
                field.value = profile[key];
            }

        });

        details.hidden = true;
        form.hidden = false;

        editButton.hidden = true;
        message.hidden = true;

        form.elements.namedItem('fullName').focus();

    });


    /* Cancel Editing */

    function closeEditMode() {

        form.hidden = true;
        details.hidden = false;

        editButton.hidden = false;

    }

    cancelButton.addEventListener(
        'click',
        function () {

            closeEditMode();

            editButton.focus();

        }
    );


    /* Save Profile Changes */

    form.addEventListener('submit', function (event) {

        event.preventDefault();

        const updatedProfile = Object.fromEntries(
            new FormData(form).entries()
        );

        Object.keys(updatedProfile)
            .forEach(function (key) {

                updatedProfile[key] =
                    updatedProfile[key].trim();

            });


        /* Validate Required Fields */

        if (!updatedProfile.fullName) {

            const nameField =
                form.elements.namedItem('fullName');

            nameField.value = '';

            nameField.reportValidity();

            return;

        }

        profile = updatedProfile;

        let stored = true;


        /* Save Demonstration Details For Current Tab */

        try {

            sessionStorage.setItem(

                storageKey,

                JSON.stringify(profile)

            );

        } catch (error) {

            stored = false;

        }

        displayProfile();

        closeEditMode();

        message.textContent = stored

            ? 'Profile updated successfully in this preview. No database record was changed.'

            : 'Profile updated for this page only. Temporary storage is unavailable.';

        message.hidden = false;

        editButton.focus();

    });


    /* Initial Profile Display */

    displayProfile();

})();
