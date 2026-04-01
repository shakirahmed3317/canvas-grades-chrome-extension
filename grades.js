document.addEventListener('DOMContentLoaded', function () {
    document.getElementById('change-classes-btn').addEventListener('click', function () {
        chrome.storage.local.remove('selectedClasses', function () {
            window.location.href = 'classes.html';
        });
    });

    chrome.storage.local.get(['selectedClasses', 'canvasURL', 'creditHours'], function (result) {
        const container = document.getElementById('grades-list');
        const selected = result.selectedClasses || [];
        const creditHours = result.creditHours || {};

        if (selected.length === 0) {
            container.innerHTML = '<p style="color:#aab0bf; font-size:13px;">No classes selected.</p>';
            return;
        }

        const selectedNames = new Set(selected.map(c => c.name));

        fetch(`https://${result.canvasURL}/api/v1/users/self`)
            .then(r => r.json())
            .then(user => {
                const first = user.name?.split(' ')[0] || 'there';
                document.getElementById('grades-subtitle').textContent = `Hello ${first}, your grades:`;
            });

        fetch(`https://${result.canvasURL}/api/v1/courses?include[]=total_scores&per_page=100&page=1`)
            .then(response => response.json())
            .then(data => {
                const filtered = data.filter(course => selectedNames.has(course.name));

                if (filtered.length === 0) {
                    container.innerHTML = '<p style="color:#aab0bf; font-size:13px;">No grades found.</p>';
                    return;
                }

                function scoreToGPA(score) {
                    if (score >= 93) return 4.0;
                    if (score >= 90) return 3.7;
                    if (score >= 87) return 3.3;
                    if (score >= 83) return 3.0;
                    if (score >= 80) return 2.7;
                    if (score >= 77) return 2.3;
                    if (score >= 73) return 2.0;
                    if (score >= 70) return 1.7;
                    if (score >= 67) return 1.3;
                    if (score >= 63) return 1.0;
                    if (score >= 60) return 0.7;
                    return 0.0;
                }

                function recalcGPA() {
                    let totalPoints = 0, totalCredits = 0;
                    filtered.forEach(course => {
                        const score = course.enrollments?.[0]?.computed_current_score;
                        if (score == null) return;
                        const credits = parseInt(creditHours[course.name] ?? 3);
                        totalPoints += scoreToGPA(score) * credits;
                        totalCredits += credits;
                    });
                    const banner = document.getElementById('gpa-banner');
                    if (totalCredits > 0) {
                        banner.className = 'gpa-banner';
                        banner.innerHTML = `<span class="gpa-label">Estimated GPA (w/o curves)</span><span class="gpa-value">${(totalPoints / totalCredits).toFixed(2)}</span>`;
                    }
                }

                recalcGPA();

                filtered.forEach(course => {
                    const score = course.enrollments?.[0]?.computed_current_score;

                    const card = document.createElement('div');
                    card.className = 'grade-card';

                    const select = document.createElement('select');
                    select.className = 'credits-select';
                    [1, 2, 3, 4].forEach(n => {
                        const opt = document.createElement('option');
                        opt.value = n;
                        opt.textContent = `${n} cr`;
                        if ((creditHours[course.name] ?? 3) == n) opt.selected = true;
                        select.appendChild(opt);
                    });
                    select.addEventListener('change', function () {
                        creditHours[course.name] = parseInt(this.value);
                        chrome.storage.local.set({ creditHours });
                        recalcGPA();
                    });

                    const name = document.createElement('span');
                    name.className = 'grade-card-name';
                    name.textContent = course.name;

                    const badge = document.createElement('span');
                    badge.className = 'grade-badge' + (score != null ? '' : ' grade-na');
                    badge.textContent = score != null ? `${score}%` : 'N/A';

                    card.appendChild(name);
                    card.appendChild(badge);
                    card.appendChild(select);
                    container.appendChild(card);
                });
            });
    });
});
