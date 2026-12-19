/* Theme, language, experience view, and page utilities */

const html = document.documentElement;
const themeToggle = document.getElementById('themeToggle');
const langButtons = document.querySelectorAll('.lang-btn');
const toggleBtns = document.querySelectorAll('.toggle-btn');
const listView = document.querySelector('.view-list');
const timelineView = document.querySelector('.view-timeline');
const scrollProgress = document.getElementById('scrollProgress');
const backToTop = document.getElementById('backToTop');

/* ==========================================================================
   Thème avec transition circulaire
   ========================================================================== */

function loadTheme() {
    const saved = localStorage.getItem('theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    html.setAttribute('data-theme', saved || (prefersDark ? 'dark' : 'light'));
}

function setTheme(theme) {
    html.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
}

let themeBusy = false;

if (themeToggle) {
    themeToggle.addEventListener('click', async (event) => {
        if (themeBusy) return;

        const next = html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        if (!document.startViewTransition || reducedMotion) {
            setTheme(next);
            return;
        }

        const rect = themeToggle.getBoundingClientRect();
        const x = (event.clientX > 0 ? event.clientX : rect.left + rect.width / 2);
        const y = (event.clientY > 0 ? event.clientY : rect.top + rect.height / 2);
        const radius = Math.ceil(Math.hypot(
            Math.max(x, innerWidth - x),
            Math.max(y, innerHeight - y)
        ));

        html.style.setProperty('--vt-x', `${x}px`);
        html.style.setProperty('--vt-y', `${y}px`);
        html.style.setProperty('--vt-radius', `${radius}px`);
        html.setAttribute('data-vt', next === 'dark' ? 'to-dark' : 'to-light');

        themeBusy = true;

        try {
            const transition = document.startViewTransition(() => setTheme(next));
            await transition.finished;
        } catch (error) {
            setTheme(next);
        } finally {
            html.removeAttribute('data-vt');
            html.style.removeProperty('--vt-x');
            html.style.removeProperty('--vt-y');
            html.style.removeProperty('--vt-radius');
            themeBusy = false;
        }
    });
}

loadTheme();

/* ==========================================================================
   Switch de langue FR / EN
   ========================================================================== */

let currentLang = localStorage.getItem('lang') || 'fr';

function updateLanguage(lang) {
    currentLang = lang;
    localStorage.setItem('lang', lang);
    html.setAttribute('lang', lang);

    langButtons.forEach(button => {
        button.classList.toggle('active', button.dataset.lang === lang);
    });

    document.querySelectorAll(`[data-${lang}]`).forEach(element => {
        const translation = element.getAttribute(`data-${lang}`);
        if (translation === null) return;

        if (element.matches('input, textarea')) {
            element.placeholder = translation;
        } else {
            const textNode = Array.from(element.childNodes).find(node => node.nodeType === Node.TEXT_NODE);
            if (textNode) {
                textNode.nodeValue = translation;
            } else if (!element.children.length) {
                element.textContent = translation;
            }
        }
    });
}

langButtons.forEach(button => {
    button.addEventListener('click', () => updateLanguage(button.dataset.lang));
});

updateLanguage(currentLang);

/* ==========================================================================
   Bascule Liste / Timeline des expériences
   ========================================================================== */

if (toggleBtns.length && listView && timelineView) {
    toggleBtns.forEach(button => {
        button.addEventListener('click', () => {
            const view = button.dataset.view;
            toggleBtns.forEach(b => b.classList.remove('active'));
            button.classList.add('active');
            listView.style.display = view === 'list' ? 'block' : 'none';
            timelineView.style.display = view === 'list' ? 'none' : 'block';
        });
    });
}

/* ==========================================================================
   Barre de progression du scroll et bouton retour en haut
   ========================================================================== */

function updateScrollUI() {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const percent = maxScroll > 0 ? (window.scrollY / maxScroll) * 100 : 0;

    if (scrollProgress) {
        scrollProgress.style.width = `${Math.max(0, Math.min(100, percent))}%`;
    }

    if (backToTop) {
        backToTop.classList.toggle('visible', window.scrollY > 420);
    }
}

window.addEventListener('scroll', updateScrollUI, { passive: true });
window.addEventListener('resize', updateScrollUI);
updateScrollUI();

if (backToTop) {
    backToTop.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}