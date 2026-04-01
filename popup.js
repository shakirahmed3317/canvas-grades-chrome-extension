function goBack() {
    window.location.href = 'popup.html';
}

document.addEventListener('DOMContentLoaded', function () {
    const backBtn = document.getElementById('back-btn');
    if (backBtn) {
        backBtn.addEventListener('click', goBack);
    }

    chrome.storage.local.get(['selectedClasses', 'canvasURL'], function (result) {
        if (result.selectedClasses && result.selectedClasses.length > 0) {
            window.location.href = 'grades.html';
            return;
        }
        if (result.canvasURL) {
            fetchClasses(result.canvasURL);
            return;
        }

        const authForm = document.getElementById('auth-form');
        if (authForm) {
            authForm.addEventListener('submit', function (e) {
                e.preventDefault();
                authenticateThenCheck();
            });
        }
    });
});

function authenticateThenCheck() {
    const url = document.getElementById('canvas-url').value;
    chrome.storage.local.set({ canvasURL: url }, function () {
        checkAuth(url);
    });
}

function checkAuth(canvasURL) {
    fetch(`https://${canvasURL}/api/v1/users/self`)
    .then(response => {
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }
        return response.json();
    })
    .then(data => {
        console.log("Authenticated successfully: ", data.name);
        fetchClasses(canvasURL);
    })
    .catch(error => {
        console.log("Auth failed: ", error.message);
    });
}
// let user select classes because canvas shows all classes no matter the semester
// after user selects classes, add to local storage (classes for that semester)
// if selectedClasses exists redirect to grades.html
// there should be a way for users to select classes again if new sem beings
function fetchClasses(canvasURL) {
    fetch(`https://${canvasURL}/api/v1/courses?per_page=86`)
    .then(response => {
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }
        return response.json();
    })
    .then(data => {
        const classes = data.map(course => ({
            name: course.name,
        }));
        chrome.storage.local.set({ classes }, function () {
            window.location.href = 'classes.html';
        });
        console.log(classes);
    })
}
