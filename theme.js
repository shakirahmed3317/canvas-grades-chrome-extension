chrome.storage.local.get(['theme', 'darkMode'], function (result) {
    if (result.theme && result.theme !== 'red') {
        document.documentElement.setAttribute('data-theme', result.theme);
    }
    if (result.darkMode) {
        document.documentElement.setAttribute('data-dark', '');
    }
});
