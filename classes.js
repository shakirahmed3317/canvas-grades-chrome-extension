document.addEventListener('DOMContentLoaded', function () {
    chrome.storage.local.get(['classes'], function (result) {
        const list = document.getElementById('class-list');
        if (!result.classes || result.classes.length === 0) {
            list.innerHTML = '<li>No classes found.</li>';
            return;
        }
        result.classes.forEach((course, i) => {
            const li = document.createElement('li');
            li.className = 'class-item';

            const checkbox = document.createElement('input');
            checkbox.type = 'checkbox';
            checkbox.id = `course-${i}`;

            const label = document.createElement('label');
            label.htmlFor = `course-${i}`;
            label.textContent = course.name;

            li.appendChild(checkbox);
            li.appendChild(label);
            li.addEventListener('click', () => { checkbox.checked = !checkbox.checked; });
            checkbox.addEventListener('click', e => e.stopPropagation());

            list.appendChild(li);
        });
    });

    document.getElementById('search-box').addEventListener('input', function () {
        const query = this.value.toLowerCase();
        document.querySelectorAll('#class-list li').forEach(li => {
            const name = li.querySelector('label').textContent.toLowerCase();
            li.style.display = name.includes(query) ? '' : 'none';
        });
    });

    document.getElementById('confirm-btn').addEventListener('click', function () {
        chrome.storage.local.get(['classes'], function (result) {
            const checked = [...document.querySelectorAll('#class-list input[type="checkbox"]:checked')]
                .map(cb => {
                    const index = parseInt(cb.id.replace('course-', ''));
                    return result.classes[index];
                });

            chrome.storage.local.set({ selectedClasses: checked }, function () {
                window.location.href = 'grades.html';
            });
        });
    });
});
