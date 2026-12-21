// Shared posts.json loader: fetches once per page and hands the same promise
// to every consumer (post list, post navigation, heatmap), avoiding duplicate
// requests. No cache-busting query string — GitHub Pages serves ETags, so
// repeat visits get a cheap 304 instead of a full download every time.
// Root-absolute path so it also works from generated pages under /p/.
window.PostsIndex = window.PostsIndex || (function () {
    const CACHE_KEY = 'postsIndex.v1';
    let promise = null;

    // Session cache: lets a page paint its list immediately from the last known
    // index while the network request (usually a 304) is still in flight.
    function readCache() {
        try {
            const raw = sessionStorage.getItem(CACHE_KEY);
            if (!raw) return null;
            const parsed = JSON.parse(raw);
            return Array.isArray(parsed) && parsed.length ? parsed : null;
        } catch (e) {
            return null;
        }
    }

    function writeCache(posts) {
        try {
            sessionStorage.setItem(CACHE_KEY, JSON.stringify(posts));
        } catch (e) {
            // Quota exceeded or storage blocked — caching is best-effort only.
        }
    }

    return {
        // Synchronous copy from the session cache, or null. Callers use it for
        // an instant first paint and still await load() for the fresh index.
        cached() {
            return readCache();
        },

        load() {
            if (!promise) {
                promise = fetch('/posts.json')
                    .then((response) => {
                        if (!response.ok) throw new Error('Failed to load posts.json');
                        return response.json();
                    })
                    .then((posts) => {
                        const list = Array.isArray(posts) ? posts : [];
                        writeCache(list);
                        return list;
                    })
                    .catch((error) => {
                        // Offline or failed request: fall back to the cached
                        // copy instead of rendering an empty page.
                        const cached = readCache();
                        if (cached) return cached;
                        throw error;
                    });
            }
            return promise;
        }
    };
})();

(function () {
    const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

    function toMonthKey(dateValue) {
        if (typeof dateValue !== 'string') return null;
        const match = dateValue.match(/^(\d{4})-(\d{2})-\d{2}$/);
        if (!match) return null;
        const year = Number(match[1]);
        const monthIndex = Number(match[2]) - 1;
        if (!Number.isInteger(year) || monthIndex < 0 || monthIndex > 11) return null;
        return { year, monthIndex };
    }

    function getLevel(count) {
        if (count <= 0) return 0;
        if (count <= 2) return 1;
        if (count <= 4) return 2;
        if (count <= 7) return 3;
        return 4;
    }


    function createCell(year, monthIndex, count, level) {
        const monthKey = `${year}-${String(monthIndex + 1).padStart(2, '0')}`;
        const label = `${monthKey} (${MONTH_NAMES[monthIndex]} ${year}): ${count} post${count === 1 ? '' : 's'}`;

        // Months with posts link to the homepage filtered to that month. Empty
        // months stay inert <div>s so the grid isn't a wall of dead links.
        let cell;
        if (count > 0) {
            cell = document.createElement('a');
            cell.href = `/index.html?month=${monthKey}`;
            cell.setAttribute('aria-label', `${label} — view posts`);
            cell.addEventListener('click', () => {
                if (typeof window.gtag === 'function') {
                    window.gtag('event', 'heatmap_month_click', { month: monthKey, posts: count });
                }
            });
        } else {
            cell = document.createElement('div');
            cell.setAttribute('role', 'img');
            cell.setAttribute('aria-label', label);
        }

        cell.className = `heatmap-cell heatmap-level-${level}`;
        cell.dataset.month = MONTH_NAMES[monthIndex];
        if (count && new URLSearchParams(location.search).get('month') === monthKey) {
            cell.setAttribute('aria-current', 'true');
        }
        cell.title = label;
        return cell;
    }

    function renderHeatmap(root, posts) {

        const counts = new Map();

        posts.forEach((post) => {
            const parsed = toMonthKey(post.date);
            if (!parsed) return;
            const key = `${parsed.year}-${parsed.monthIndex}`;
            counts.set(key, (counts.get(key) || 0) + 1);
        });

        const yearSet = new Set();
        counts.forEach((_, key) => {
            const year = Number(key.split('-')[0]);
            if (Number.isInteger(year)) yearSet.add(year);
        });

        if (yearSet.size === 0) {
            root.innerHTML = '<p class="heatmap-empty">No post data yet.</p>';
            return;
        }

        const years = Array.from(yearSet).sort((a, b) => b - a);
        const widget = document.createElement('div');
        widget.className = 'heatmap-widget';

        const picker = document.createElement('div');
        picker.className = 'years';
        widget.append(picker);
        const selected = Number(new URLSearchParams(location.search).get('month')?.slice(0, 4));
        const initial = years.includes(selected) ? selected : years[0];
        years.forEach((year) => {
            const yearSection = document.createElement('div');
            yearSection.className = 'heatmap-year';
            const button = document.createElement('button');
            button.type = 'button';
            button.textContent = year;
            button.setAttribute('aria-pressed', String(initial === year));
            yearSection.classList.toggle('selected', initial === year);
            button.onclick = () => {
                const prevBtn = picker.querySelector('[aria-pressed=true]');
                const prevYear = widget.querySelector('.heatmap-year.selected');
                if (prevBtn) prevBtn.setAttribute('aria-pressed', 'false');
                if (prevYear) prevYear.classList.remove('selected');
                button.setAttribute('aria-pressed', 'true');
                yearSection.classList.add('selected');
            };
            picker.append(button);

            const yearLabel = document.createElement('span');
            yearLabel.className = 'heatmap-year-label';
            yearLabel.textContent = year;
            yearSection.appendChild(yearLabel);

            const grid = document.createElement('div');
            grid.className = 'heatmap-year-grid';
            for (let monthIndex = 0; monthIndex < 12; monthIndex += 1) {
                const key = `${year}-${monthIndex}`;
                const count = counts.get(key) || 0;
                const level = getLevel(count);
                grid.appendChild(createCell(year, monthIndex, count, level));
            }
            yearSection.appendChild(grid);

            widget.appendChild(yearSection);
        });

        const legend = document.createElement('div');
        legend.className = 'heatmap-legend';
        legend.setAttribute('aria-hidden', 'true');
        legend.innerHTML = `
            <span>Less</span>
            <span class="heatmap-cell heatmap-level-0"></span>
            <span class="heatmap-cell heatmap-level-1"></span>
            <span class="heatmap-cell heatmap-level-2"></span>
            <span class="heatmap-cell heatmap-level-3"></span>
            <span class="heatmap-cell heatmap-level-4"></span>
            <span>More</span>
        `;
        widget.appendChild(legend);

        root.innerHTML = '';
        root.appendChild(widget);
    }

    async function mountHeatmap(root) {
        root.innerHTML = '<p class="heatmap-empty">Loading writing heatmap...</p>';

        try {
            const posts = await window.PostsIndex.load();
            renderHeatmap(root, posts);
        } catch (error) {
            console.error('Heatmap error:', error);
            root.innerHTML = '<p class="heatmap-empty">Could not load writing heatmap.</p>';
        }
    }

    function init() {
        const roots = document.querySelectorAll('.monthly-heatmap-root');
        if (!roots.length) return;
        roots.forEach((root) => {
            mountHeatmap(root);
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
