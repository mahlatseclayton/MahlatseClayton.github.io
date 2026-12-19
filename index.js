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

    // Header background once the page is scrolled
    const onScroll = () => {
        if (header) header.classList.toggle('scrolled', window.scrollY > 10);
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
            if (navLinks.classList.contains('open') && !header.contains(e.target)) setMenu(false);
        });
    }

    // Highlight the nav link of the section in view (single-page sections only)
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
        }, { rootMargin: '-45% 0px -50% 0px' });
        sections.forEach(s => spy.observe(s));
    }

    // Reveal-on-scroll
    const reveals = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window) {
        const io = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('in');
                    io.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
        reveals.forEach(el => io.observe(el));
    } else {
        reveals.forEach(el => el.classList.add('in'));
    }

    // Certificate lightbox
    const lightbox = document.getElementById('lightbox');
    if (lightbox && typeof lightbox.showModal === 'function') {
        const lbImg = lightbox.querySelector('img');
        const lbCaption = lightbox.querySelector('.lightbox-caption');
        document.querySelectorAll('[data-lightbox]').forEach(trigger => {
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
        // Fallback: open the image in a new tab
        document.querySelectorAll('[data-lightbox]').forEach(trigger => {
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
            btn.innerText = 'Sending...';
            btn.disabled = true;

            const finish = (text, background) => {
                btn.innerText = text;
                btn.style.background = background;
                setTimeout(() => {
                    btn.innerText = originalText;
                    btn.style.background = '';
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
                    finish('Message sent!', 'linear-gradient(135deg, #34D399, #059669)');
                } else {
                    finish('Error, try again', 'linear-gradient(135deg, #ef4444, #b91c1c)');
                }
            }).catch(() => {
                finish('Error, try again', 'linear-gradient(135deg, #ef4444, #b91c1c)');
            });
        });
    }
});
