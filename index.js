// Kept for older pages that still call these from onclick handlers.
function downloadCV() {
    window.open("files/Clayton_CV_latest.pdf", "_blank");
}
function showContact() {
    window.location.href = "index.html#contacts";
}
function getUrl() {
    window.location.href = "https://mentormenteeconnect2.web.app/";
}

document.addEventListener('DOMContentLoaded', () => {
    const header = document.getElementById('header');
    const toggle = document.querySelector('.nav-toggle');
    const navLinks = document.getElementById('navLinks');

    // Hairline under the header once the page is scrolled
    const onScroll = () => {
        if (header) header.classList.toggle('scrolled', window.scrollY > 8);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    // Mobile menu
    const setMenu = (open) => {
        if (!toggle || !navLinks) return;
        toggle.setAttribute('aria-expanded', String(open));
        navLinks.classList.toggle('open', open);
        if (header) header.classList.toggle('menu-open', open);
    };
    if (toggle && navLinks) {
        toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
        navLinks.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));
        document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });
        document.addEventListener('click', (e) => {
            if (navLinks.classList.contains('open') && header && !header.contains(e.target)) setMenu(false);
        });
    }

    // Underline the nav link of the section currently in view
    const sectionLinks = Array.from(document.querySelectorAll('.nav-link[href^="#"]'));
    const sections = sectionLinks
        .map(link => document.querySelector(link.getAttribute('href')))
        .filter(Boolean);
    if ('IntersectionObserver' in window && sections.length) {
        const spy = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) return;
                sectionLinks.forEach(link => {
                    link.classList.toggle('active', link.getAttribute('href') === '#' + entry.target.id);
                });
            });
        }, { rootMargin: '-40% 0px -55% 0px' });
        sections.forEach(s => spy.observe(s));
    }

    // Certificate lightbox
    const lightbox = document.getElementById('lightbox');
    const triggers = document.querySelectorAll('[data-lightbox]');
    if (lightbox && typeof lightbox.showModal === 'function') {
        const lbImg = lightbox.querySelector('img');
        const lbCaption = lightbox.querySelector('.lightbox-caption');
        triggers.forEach(trigger => {
            trigger.addEventListener('click', () => {
                lbImg.src = trigger.dataset.lightbox;
                lbImg.alt = trigger.dataset.caption || '';
                lbCaption.textContent = trigger.dataset.caption || '';
                lightbox.showModal();
            });
        });
        lightbox.querySelector('.lightbox-close').addEventListener('click', () => lightbox.close());
        lightbox.addEventListener('click', (e) => { if (e.target === lightbox) lightbox.close(); });
    } else {
        triggers.forEach(trigger => {
            trigger.addEventListener('click', () => window.open(trigger.dataset.lightbox, '_blank'));
        });
    }

    // Footer year
    const year = document.getElementById('year');
    if (year) year.textContent = new Date().getFullYear();

    // Contact form: submit via FormSubmit AJAX and reset the fields
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', function (e) {
            e.preventDefault();
            const btn = this.querySelector('.submitBtn');
            const originalText = btn.innerText;
            btn.innerText = 'Sending…';
            btn.disabled = true;

            const finish = (text, color) => {
                btn.innerText = text;
                btn.style.background = color;
                btn.style.borderColor = color;
                setTimeout(() => {
                    btn.innerText = originalText;
                    btn.style.background = '';
                    btn.style.borderColor = '';
                    btn.disabled = false;
                }, 3500);
            };

            fetch(this.action, {
                method: 'POST',
                body: new FormData(this),
                headers: { 'Accept': 'application/json' }
            }).then(response => {
                if (response.ok) {
                    this.reset();
                    finish('Message sent. Thank you.', '#2F5D3A');
                } else {
                    finish('Could not send. Please try again.', '#8B2C2C');
                }
            }).catch(() => {
                finish('Could not send. Please try again.', '#8B2C2C');
            });
        });
    }
});
