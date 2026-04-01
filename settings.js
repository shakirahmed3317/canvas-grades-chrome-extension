document.addEventListener('DOMContentLoaded', function () {
    // Dark mode toggle
    const darkToggle = document.getElementById('dark-mode-toggle');
    chrome.storage.local.get(['darkMode'], function (result) {
        darkToggle.checked = !!result.darkMode;
    });
    darkToggle.addEventListener('change', function () {
        const enabled = this.checked;
        chrome.storage.local.set({ darkMode: enabled }, function () {
            if (enabled) {
                document.documentElement.setAttribute('data-dark', '');
            } else {
                document.documentElement.removeAttribute('data-dark');
            }
        });
    });

    // Theme swatches
    chrome.storage.local.get(['theme'], function (result) {
        const current = result.theme || 'red';
        document.querySelectorAll('.theme-swatch').forEach(swatch => {
            if (swatch.dataset.theme === current) swatch.classList.add('active');
            swatch.addEventListener('click', function () {
                const theme = this.dataset.theme;
                chrome.storage.local.set({ theme }, function () {
                    document.querySelectorAll('.theme-swatch').forEach(s => s.classList.remove('active'));
                    swatch.classList.add('active');
                    if (theme === 'red') {
                        document.documentElement.removeAttribute('data-theme');
                    } else {
                        document.documentElement.setAttribute('data-theme', theme);
                    }
                });
            });
        });
    });

    // Reset
    document.getElementById('reset-btn').addEventListener('click', function () {
        chrome.storage.local.clear(function () {
            const confirm = document.getElementById('reset-confirm');
            confirm.style.display = 'block';
            setTimeout(() => { window.location.href = 'popup.html'; }, 1500);
        });
    });
});
