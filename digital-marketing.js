(function () {
    'use strict';

    // Category filter tabs for verified services
    const filterButtons = Array.from(document.querySelectorAll('.dm-filter-btn'));
    const serviceCards = Array.from(document.querySelectorAll('.dm-service-card'));

    filterButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
            const filter = btn.dataset.filter || 'all';
            filterButtons.forEach((b) => {
                const active = b === btn;
                b.classList.toggle('is-active', active);
                b.setAttribute('aria-pressed', active ? 'true' : 'false');
            });

            serviceCards.forEach((card) => {
                const group = card.dataset.category || '';
                const visible = filter === 'all' || group === filter;
                card.classList.toggle('is-hidden', !visible);
            });
        });
    });

    // Responsive navigation drawer toggle
    const mobileToggle = document.getElementById('dmMobileToggle');
    const navLinks = document.getElementById('dmNavLinks');

    if (mobileToggle && navLinks) {
        mobileToggle.addEventListener('click', () => {
            const isOpen = navLinks.classList.toggle('is-open');
            mobileToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
        });

        navLinks.querySelectorAll('a').forEach((link) => {
            link.addEventListener('click', () => {
                navLinks.classList.remove('is-open');
                mobileToggle.setAttribute('aria-expanded', 'false');
            });
        });
    }
})();
