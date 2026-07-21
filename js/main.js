/* ============================================================
   MAC SHIP HOLDING PTE. LTD. — Main JavaScript
   ============================================================
   Features:
   - Sticky header on scroll
   - Mobile hamburger menu
   - Smooth scroll for anchor links with header offset
   - Active nav link highlighting via Intersection Observer
   - Scroll-triggered reveal animations
   - Counter animation for stats
   - Back to Top button
   - Contact form validation
   ============================================================ */

(function () {
    'use strict';

    /* =========================================================
       DOM REFERENCES
       ========================================================= */
    const header = document.getElementById('header');
    const mainNav = document.getElementById('main-nav');
    const hamburger = document.getElementById('hamburger');
    const backToTop = document.getElementById('back-to-top');
    const contactForm = document.getElementById('contact-form');
    const formSuccess = document.getElementById('form-success');
    const allNavLinks = document.querySelectorAll('.header__nav-link');
    const allSections = document.querySelectorAll('section[id]');

    /* =========================================================
       1. STICKY HEADER
       ========================================================= */
    function handleScroll() {
        const scrollPos = window.scrollY;

        // Toggle scrolled class
        header.classList.toggle('header--scrolled', scrollPos > 50);

        // Back to top button
        backToTop.classList.toggle('back-to-top--visible', scrollPos > 400);
    }

    window.addEventListener('scroll', handleScroll, { passive: true });

    /* =========================================================
       2. MOBILE MENU
       ========================================================= */
    function openMenu() {
        mainNav.classList.add('header__nav--open');
        hamburger.classList.add('header__hamburger--open');
        hamburger.setAttribute('aria-expanded', 'true');
        document.body.style.overflow = 'hidden';
    }

    function closeMenu() {
        mainNav.classList.remove('header__nav--open');
        hamburger.classList.remove('header__hamburger--open');
        hamburger.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
    }

    hamburger.addEventListener('click', function () {
        if (mainNav.classList.contains('header__nav--open')) {
            closeMenu();
        } else {
            openMenu();
        }
    });

    // Close menu when clicking a nav link (mobile)
    allNavLinks.forEach(function (link) {
        link.addEventListener('click', function () {
            if (mainNav.classList.contains('header__nav--open')) {
                closeMenu();
            }
        });
    });

    // Close menu on Escape key
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && mainNav.classList.contains('header__nav--open')) {
            closeMenu();
        }
    });

    /* =========================================================
       3. SMOOTH SCROLL WITH OFFSET
       ========================================================= */
    const NAV_HEIGHT = 80;
    const NAV_HEIGHT_MOBILE = 64;

    document.addEventListener('click', function (e) {
        var link = e.target.closest('a[href^="#"]');
        if (!link) return;

        var targetId = link.getAttribute('href');
        if (targetId === '#') return;

        var target = document.querySelector(targetId);
        if (!target) return;

        e.preventDefault();

        var headerHeight = window.innerWidth <= 768 ? NAV_HEIGHT_MOBILE : NAV_HEIGHT;
        var targetPosition = target.getBoundingClientRect().top + window.pageYOffset - headerHeight;

        window.scrollTo({
            top: targetPosition,
            behavior: 'smooth'
        });
    });

    /* =========================================================
       4. ACTIVE NAV LINK (Intersection Observer)
       ========================================================= */
    var observerOptions = {
        root: null,
        rootMargin: '-20% 0px -60% 0px',
        threshold: 0
    };

    var sectionObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;

            var id = entry.target.getAttribute('id');
            allNavLinks.forEach(function (link) {
                link.classList.toggle('active', link.getAttribute('href') === '#' + id);
            });
        });
    }, observerOptions);

    allSections.forEach(function (section) {
        sectionObserver.observe(section);
    });

    /* =========================================================
       5. SCROLL REVEAL ANIMATIONS
       ========================================================= */
    var revealObserver = new IntersectionObserver(
        function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add('revealed');
                    revealObserver.unobserve(entry.target);
                }
            });
        },
        {
            root: null,
            rootMargin: '0px 0px -50px 0px',
            threshold: 0.1
        }
    );

    document.querySelectorAll('.reveal').forEach(function (el) {
        revealObserver.observe(el);
    });

    /* =========================================================
       6. COUNTER ANIMATION
       ========================================================= */
    function animateCounter(el, target, suffix) {
        var duration = 1800;
        var startTime = null;
        var startVal = 0;

        function step(timestamp) {
            if (!startTime) startTime = timestamp;
            var progress = Math.min((timestamp - startTime) / duration, 1);

            // Ease out cubic
            var eased = 1 - Math.pow(1 - progress, 3);
            var current = Math.round(eased * target);

            el.textContent = current + (suffix || '');

            if (progress < 1) {
                requestAnimationFrame(step);
            }
        }

        requestAnimationFrame(step);
    }

    var counterObserver = new IntersectionObserver(
        function (entries) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) return;

                var el = entry.target;
                var target = parseInt(el.getAttribute('data-count'), 10);
                var suffix = el.getAttribute('data-suffix') || '';

                if (isNaN(target)) return;

                // For year "2021" just set it
                if (target > 1900) {
                    el.textContent = target;
                } else {
                    animateCounter(el, target, suffix);
                }

                counterObserver.unobserve(el);
            });
        },
        { threshold: 0.5 }
    );

    document.querySelectorAll('[data-count]').forEach(function (el) {
        counterObserver.observe(el);
    });

    /* =========================================================
       7. BACK TO TOP
       ========================================================= */
    backToTop.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    /* =========================================================
       8. CONTACT FORM VALIDATION
       ========================================================= */
    if (contactForm) {
        var nameInput = document.getElementById('name');
        var emailInput = document.getElementById('email');
        var subjectInput = document.getElementById('subject');
        var messageInput = document.getElementById('message');

        var nameError = document.getElementById('name-error');
        var emailError = document.getElementById('email-error');
        var subjectError = document.getElementById('subject-error');
        var messageError = document.getElementById('message-error');

        function showError(input, errorEl, message) {
            input.classList.add('form__input--error');
            errorEl.textContent = message;
        }

        function clearError(input, errorEl) {
            input.classList.remove('form__input--error');
            errorEl.textContent = '';
        }

        function validateEmail(email) {
            return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
        }

        // Real-time validation on blur
        nameInput.addEventListener('blur', function () {
            if (nameInput.value.trim() === '') {
                showError(nameInput, nameError, 'Please enter your full name.');
            } else if (nameInput.value.trim().length < 2) {
                showError(nameInput, nameError, 'Name must be at least 2 characters.');
            } else {
                clearError(nameInput, nameError);
            }
        });

        emailInput.addEventListener('blur', function () {
            if (emailInput.value.trim() === '') {
                showError(emailInput, emailError, 'Please enter your email address.');
            } else if (!validateEmail(emailInput.value.trim())) {
                showError(emailInput, emailError, 'Please enter a valid email address.');
            } else {
                clearError(emailInput, emailError);
            }
        });

        subjectInput.addEventListener('blur', function () {
            if (subjectInput.value.trim() === '') {
                showError(subjectInput, subjectError, 'Please enter a subject.');
            } else {
                clearError(subjectInput, subjectError);
            }
        });

        messageInput.addEventListener('blur', function () {
            if (messageInput.value.trim() === '') {
                showError(messageInput, messageError, 'Please enter your message.');
            } else if (messageInput.value.trim().length < 10) {
                showError(messageInput, messageError, 'Message must be at least 10 characters.');
            } else {
                clearError(messageInput, messageError);
            }
        });

        contactForm.addEventListener('submit', function (e) {
            var isValid = true;

            // Validate all fields
            if (nameInput.value.trim() === '') {
                showError(nameInput, nameError, 'Please enter your full name.');
                isValid = false;
            } else if (nameInput.value.trim().length < 2) {
                showError(nameInput, nameError, 'Name must be at least 2 characters.');
                isValid = false;
            } else {
                clearError(nameInput, nameError);
            }

            if (emailInput.value.trim() === '') {
                showError(emailInput, emailError, 'Please enter your email address.');
                isValid = false;
            } else if (!validateEmail(emailInput.value.trim())) {
                showError(emailInput, emailError, 'Please enter a valid email address.');
                isValid = false;
            } else {
                clearError(emailInput, emailError);
            }

            if (subjectInput.value.trim() === '') {
                showError(subjectInput, subjectError, 'Please enter a subject.');
                isValid = false;
            } else {
                clearError(subjectInput, subjectError);
            }

            if (messageInput.value.trim() === '') {
                showError(messageInput, messageError, 'Please enter your message.');
                isValid = false;
            } else if (messageInput.value.trim().length < 10) {
                showError(messageInput, messageError, 'Message must be at least 10 characters.');
                isValid = false;
            } else {
                clearError(messageInput, messageError);
            }

            if (!isValid) {
                e.preventDefault();
                // Focus first field with error
                var firstError = contactForm.querySelector('.form__input--error');
                if (firstError) firstError.focus();
                return;
            }

            // Form is valid — show loading state
            var submitBtn = contactForm.querySelector('button[type="submit"]');
            var btnText = submitBtn.querySelector('.btn__text');
            var btnLoader = submitBtn.querySelector('.btn__loader');

            btnText.setAttribute('hidden', '');
            btnLoader.removeAttribute('hidden');
            submitBtn.disabled = true;

            // If using Formspree, let the form submit naturally.
            // For demo/local testing: prevent submission and show success.
            var action = contactForm.getAttribute('action');
            if (action && action.includes('your-form-id')) {
                // Demo mode — simulate success
                e.preventDefault();
                setTimeout(function () {
                    btnLoader.setAttribute('hidden', '');
                    btnText.removeAttribute('hidden');
                    submitBtn.disabled = false;
                    contactForm.reset();
                    formSuccess.removeAttribute('hidden');
                    setTimeout(function () {
                        formSuccess.setAttribute('hidden', '');
                    }, 5000);
                }, 1200);
            }
            // Otherwise, form submits to Formspree normally.
        });
    }

    /* =========================================================
       9. INIT
       ========================================================= */
    // Set initial scroll state
    handleScroll();

})();
