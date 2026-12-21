// Shared layout module: builds the header (brand and nav) and
// the site footer so each page only carries its unique content.
//
// Mount points:
//   <header data-layout-rail></header>
//   <footer class="site-footer" data-layout-footer></footer>
//
// The active nav item comes from <body data-page="home|about">.
// Paths are root-absolute so generated pages under /p/ resolve correctly.
// Load this BEFORE monthly-heatmap.js and theme-toggle.js so the heatmap mount
// point and #themeToggle exist when those scripts initialize.
window.Layout = (function () {
    function el(tag, className, text) {
        const node = document.createElement(tag);
        if (className) node.className = className;
        if (text !== undefined) node.textContent = text;
        return node;
    }

    function buildRail(rail, activePage) {
        const brand = el('a', 'rail-brand');
        brand.href = '/index.html';
        brand.innerHTML = `<svg viewBox="0 0 36 45" aria-hidden="true">
          <g stroke="currentColor" fill="none" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.85">
            <path d="M6 29l5-7-2-12Q8 3 16 3q8 0 8 7l-2 12 6 7" opacity=".54"/>
            <path d="M5 30q2-5 8-7.5l-2-11C10 4 14 2 19 2s9 2.8 8 9l-2 11.5c4 1.7 6 4 6 7.5"/>
            <path d="M2.5 28.5Q2 27 4 27h28q2 0 1.5 2L30 41H6Z" fill="currentColor"/>
            <path d="M4 28.5h6m16 0h6" stroke="var(--bg-color)" stroke-width="1"/>
            <path d="M7 38.5h21" stroke="var(--bg-color)" stroke-width=".75" opacity=".55"/>
          </g>
        </svg>`;
        brand.append('Chinmay Deo');
        rail.appendChild(brand);
    }

    function buildFooter(footer, activePage) {
        if (activePage !== 'home') {
            const nav = el('nav', 'footer-nav');
            nav.setAttribute('aria-label', 'Site navigation');
            const home = el('a', '', 'Home');
            home.href = '/index.html';
            nav.appendChild(home);
            if (activePage !== 'about') {
                const about = el('a', '', 'About');
                about.href = '/about.html';
                nav.appendChild(about);
            }
            const search = el('a', '', 'Search');
            search.href = '/index.html#search';
            nav.appendChild(search);
            footer.appendChild(nav);
        }

        footer.appendChild(el('p', null,
            'All writing is personal. Views are my own and do not represent my employer, friends, or family.'));

        const toggle = el('div', 'theme-toggle-container');
        toggle.appendChild(el('span', 'theme-toggle-label', 'Dark'));
        const switchLabel = el('label', 'theme-toggle-switch');
        const input = document.createElement('input');
        input.type = 'checkbox';
        input.id = 'themeToggle';
        input.setAttribute('role', 'switch');
        input.setAttribute('aria-label', 'Toggle between dark and light theme');
        switchLabel.appendChild(input);
        switchLabel.appendChild(el('span', 'theme-toggle-slider'));
        toggle.appendChild(switchLabel);
        toggle.appendChild(el('span', 'theme-toggle-label', 'Light'));
        footer.appendChild(toggle);
    }

    function mount() {
        const activePage = document.body ? document.body.getAttribute('data-page') : null;
        // Direct visits fall back to the post month. Preserve archive filters
        // for readers who came here from a list on this site.
        const back = document.getElementById('backToWriting');
        if (back && document.referrer) {
            const from = new URL(document.referrer);
            if (from.origin === location.origin && ['/', '/index.html'].includes(from.pathname)) {
                back.href = from.pathname + from.search;
                back.textContent = from.searchParams.has('q') ? '← Search results' : '← Back to writing';
            }
        }
        document.querySelectorAll('[data-layout-rail]').forEach((rail) => {
            rail.innerHTML = '';
            buildRail(rail, activePage);
        });
        document.querySelectorAll('[data-layout-footer]').forEach((footer) => {
            footer.innerHTML = '';
            buildFooter(footer, activePage);
        });
    }

    // Loaded at the end of <body>, so mount points are usually already parsed.
    if (document.querySelector('[data-layout-rail], [data-layout-footer]')) {
        mount();
    } else {
        document.addEventListener('DOMContentLoaded', mount);
    }

    return { mount };
})();

// Google Analytics (GA4)
(function () {
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=G-0R7GSH6T00';
    document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    window.gtag = gtag;
    gtag('js', new Date());
    gtag('config', 'G-0R7GSH6T00');
})();
