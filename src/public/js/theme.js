
/* ========================================
   NEURALHIRE - THEME MANAGEMENT
======================================== */

(function () {

    const storageKey = 'neuralhire-theme';

    const root = document.documentElement;


    /* Retrieve the saved theme */

    function getSavedTheme() {

        try {

            const savedTheme =
                localStorage.getItem(storageKey);

            return savedTheme === 'light'
                ? 'light'
                : 'dark';

        } catch (error) {

            return 'dark';

        }

    }


    /* Update the theme switch */

    function updateSwitches(theme) {

        const switches = document.querySelectorAll(
            '.nh-theme-toggle'
        );

        switches.forEach(toggle => {

            const isLight = theme === 'light';

            toggle.setAttribute(
                'aria-checked',
                String(isLight)
            );

            toggle.title = isLight
                ? 'Switch to Dark Mode'
                : 'Switch to Light Mode';

        });

    }


    /* Apply the selected theme */

    function applyTheme(theme, savePreference = true) {

        const validTheme = theme === 'light'
            ? 'light'
            : 'dark';

        root.setAttribute(
            'data-theme',
            validTheme
        );

        updateSwitches(validTheme);


        /* Remember the selected theme */

        if (savePreference) {

            try {

                localStorage.setItem(
                    storageKey,
                    validTheme
                );

            } catch (error) {

                // Theme still works if storage is unavailable.

            }

        }

    }


    /* Apply saved theme before the page renders */

    applyTheme(getSavedTheme(), false);


    /* Initialize theme buttons */

    function initializeThemeSwitches() {

        const switches = document.querySelectorAll(
            '.nh-theme-toggle'
        );

        updateSwitches(root.dataset.theme);

        switches.forEach(toggle => {

            toggle.addEventListener('click', () => {

                const currentTheme =
                    root.dataset.theme;

                const newTheme =
                    currentTheme === 'light'
                        ? 'dark'
                        : 'light';

                applyTheme(newTheme);

            });

        });

    }


    /* Wait until the page elements are available */

    if (document.readyState === 'loading') {

        document.addEventListener(
            'DOMContentLoaded',
            initializeThemeSwitches
        );

    } else {

        initializeThemeSwitches();

    }


    /* Synchronize themes between browser tabs */

    window.addEventListener('storage', event => {

        if (event.key === storageKey) {

            applyTheme(getSavedTheme(), false);

        }

    });

})();
