/**
 * ÉTERNEL SKINCARE LANDING PAGE
 * Core Interaction and Animation Scripts
 */

document.addEventListener('DOMContentLoaded', () => {

    /* ==========================================================================
       1. Preloader Handler
       ========================================================================== */
    const loader = document.getElementById('loader');
    
    // Hide preloader when everything is fully loaded
    window.addEventListener('load', () => {
        if (loader) {
            setTimeout(() => {
                loader.classList.add('loader-hidden');
                // Remove from accessibility tree after transition completes
                loader.addEventListener('transitionend', () => {
                    loader.style.display = 'none';
                }, { once: true });
            }, 600); // Small delay to enjoy the luxurious animation loading
        }
    });

    // Fallback: in case window load event doesn't fire for some reason
    setTimeout(() => {
        if (loader && !loader.classList.contains('loader-hidden')) {
            loader.classList.add('loader-hidden');
            setTimeout(() => { loader.style.display = 'none'; }, 600);
        }
    }, 3000);


    /* ==========================================================================
       2. Sticky Header scroll status
       ========================================================================== */
    const header = document.getElementById('header');
    
    const handleHeaderScroll = () => {
        if (window.scrollY > 40) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    };
    
    window.addEventListener('scroll', handleHeaderScroll, { passive: true });
    handleHeaderScroll(); // Trigger initial call


    /* ==========================================================================
       3. Mobile Navigation Drawer & Hamburger Menu
       ========================================================================== */
    const hamburger = document.getElementById('hamburger');
    const navMenu = document.getElementById('nav-menu');
    const navLinks = document.querySelectorAll('.nav-link');
    
    const toggleMenu = () => {
        const isExpanded = hamburger.getAttribute('aria-expanded') === 'true';
        hamburger.setAttribute('aria-expanded', !isExpanded);
        hamburger.classList.toggle('active');
        navMenu.classList.toggle('active');
        
        // Lock body scrolling when mobile menu is open
        document.body.style.overflow = !isExpanded ? 'hidden' : '';
    };

    hamburger.addEventListener('click', toggleMenu);

    // Close menu when clicking navigation links or mobile buttons
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            if (navMenu.classList.contains('active')) {
                toggleMenu();
            }
        });
    });

    // Close menu if user clicks outside of it
    document.addEventListener('click', (e) => {
        if (navMenu.classList.contains('active') && 
            !navMenu.contains(e.target) && 
            !hamburger.contains(e.target)) {
            toggleMenu();
        }
    });

    // Escape key listener to close active mobile drawer (Accessibility)
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && navMenu.classList.contains('active')) {
            toggleMenu();
            hamburger.focus();
        }
    });


    /* ==========================================================================
       4. Active Navbar Item Observer
       ========================================================================== */
    const sections = document.querySelectorAll('section[id]');
    
    const activeSectionOptions = {
        root: null,
        rootMargin: '-30% 0px -60% 0px', // Trigger near middle of page
        threshold: 0
    };

    const activeSectionObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const sectionId = entry.target.getAttribute('id');
                navLinks.forEach(link => {
                    if (link.getAttribute('href') === `#${sectionId}`) {
                        link.classList.add('active');
                    } else {
                        link.classList.remove('active');
                    }
                });
            }
        });
    }, activeSectionOptions);

    sections.forEach(section => activeSectionObserver.observe(section));


    /* ==========================================================================
       5. Scroll Reveal Animation Observer
       ========================================================================== */
    const revealElements = document.querySelectorAll('.scroll-reveal');
    
    const revealOptions = {
        root: null,
        rootMargin: '0px 0px -10% 0px', // Trigger slightly before coming into view
        threshold: 0.15
    };

    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                // Unobserve once triggered to lock layout state
                observer.unobserve(entry.target);
            }
        });
    }, revealOptions);

    revealElements.forEach(elem => revealObserver.observe(elem));


    /* ==========================================================================
       6. Interactive FAQ Accordion (Single-Open Auto-Collapse)
       ========================================================================== */
    const faqTriggers = document.querySelectorAll('.faq-trigger');

    faqTriggers.forEach(trigger => {
        trigger.addEventListener('click', () => {
            const isExpanded = trigger.getAttribute('aria-expanded') === 'true';
            const answerId = trigger.getAttribute('aria-controls');
            const answer = document.getElementById(answerId);
            
            // Close all other FAQs
            faqTriggers.forEach(otherTrigger => {
                if (otherTrigger !== trigger && otherTrigger.getAttribute('aria-expanded') === 'true') {
                    otherTrigger.setAttribute('aria-expanded', 'false');
                    const otherAnswerId = otherTrigger.getAttribute('aria-controls');
                    const otherAnswer = document.getElementById(otherAnswerId);
                    if (otherAnswer) {
                        otherAnswer.style.maxHeight = '0px';
                    }
                }
            });

            // Toggle current FAQ
            if (isExpanded) {
                trigger.setAttribute('aria-expanded', 'false');
                answer.style.maxHeight = '0px';
            } else {
                trigger.setAttribute('aria-expanded', 'true');
                // Calculate scrollHeight dynamically to enable perfect CSS transitions
                answer.style.maxHeight = `${answer.scrollHeight}px`;
            }
        });
    });


    /* ==========================================================================
       7. Interactive Order Form Validation & Modals
       ========================================================================== */
    const orderForm = document.getElementById('purchase-form');
    const successModal = document.getElementById('success-modal');
    const modalCloseBtn = document.getElementById('modal-close');
    const modalOkBtn = document.getElementById('modal-ok');
    const userDisplayName = document.getElementById('user-display-name');
    const userDisplayEmail = document.getElementById('user-display-email');

    // Input Element Targets
    const fullNameInput = document.getElementById('full-name');
    const emailInput = document.getElementById('email');
    const phoneInput = document.getElementById('phone');

    // Validation Regex Rules
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    const phoneRegex = /^[+]?[(]?[0-9]{1,4}[)]?[-s./0-9]*$/;

    // Helper functions to show/hide validation states
    const setInvalid = (inputElement, errorElement, message) => {
        inputElement.classList.add('invalid');
        inputElement.setAttribute('aria-invalid', 'true');
        errorElement.textContent = message;
    };

    const setValid = (inputElement, errorElement) => {
        inputElement.classList.remove('invalid');
        inputElement.setAttribute('aria-invalid', 'false');
        errorElement.textContent = '';
    };

    // Real-time input checking helper
    const validateField = (input, errorEl, validatorFn, errorMsg) => {
        if (!validatorFn(input.value.trim())) {
            setInvalid(input, errorEl, errorMsg);
            return false;
        } else {
            setValid(input, errorEl);
            return true;
        }
    };

    // Core validation runners
    const nameCheck = (val) => val.length >= 2;
    const emailCheck = (val) => emailRegex.test(val);
    const phoneCheck = (val) => val.replace(/[^0-9]/g, '').length >= 7 && phoneRegex.test(val);

    // Bind real-time input event checks
    fullNameInput.addEventListener('input', () => {
        validateField(fullNameInput, document.getElementById('name-error'), nameCheck, 'Please enter a name of at least 2 characters.');
    });

    emailInput.addEventListener('input', () => {
        validateField(emailInput, document.getElementById('email-error'), emailCheck, 'Please enter a valid email address.');
    });

    phoneInput.addEventListener('input', () => {
        validateField(phoneInput, document.getElementById('phone-error'), phoneCheck, 'Please enter a valid phone number (at least 7 digits).');
    });

    // Form Submission Manager
    orderForm.addEventListener('submit', (e) => {
        e.preventDefault();

        // Run validation across all fields
        const isNameValid = validateField(fullNameInput, document.getElementById('name-error'), nameCheck, 'Please enter a name of at least 2 characters.');
        const isEmailValid = validateField(emailInput, document.getElementById('email-error'), emailCheck, 'Please enter a valid email address.');
        const isPhoneValid = validateField(phoneInput, document.getElementById('phone-error'), phoneCheck, 'Please enter a valid phone number.');

        if (isNameValid && isEmailValid && isPhoneValid) {
            // Assign fields to Success Modal
            userDisplayName.textContent = fullNameInput.value.trim();
            userDisplayEmail.textContent = emailInput.value.trim();

            // Toggle modal visibility
            openModal();

            // Reset form details securely
            orderForm.reset();
            
            // Clean up any remaining visual validation classes
            [fullNameInput, emailInput, phoneInput].forEach(inp => {
                inp.classList.remove('invalid');
                inp.removeAttribute('aria-invalid');
            });
        } else {
            // Focus first error field to aid accessibility screen readers
            if (!isNameValid) fullNameInput.focus();
            else if (!isEmailValid) emailInput.focus();
            else if (!isPhoneValid) phoneInput.focus();
        }
    });

    // Modal Control Functions
    let previouslyFocusedElement = null;

    const openModal = () => {
        // Cache current focus state to restore on close
        previouslyFocusedElement = document.activeElement;
        
        successModal.classList.add('active');
        successModal.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
        
        // Trap focus inside the modal for accessibility
        modalOkBtn.focus();
        successModal.addEventListener('keydown', trapFocus);
    };

    const closeModal = () => {
        successModal.classList.remove('active');
        successModal.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
        
        // Remove focus trap listener
        successModal.removeEventListener('keydown', trapFocus);
        
        // Restore focus
        if (previouslyFocusedElement) {
            previouslyFocusedElement.focus();
        }
    };

    // Modal close triggers
    [modalCloseBtn, modalOkBtn].forEach(btn => {
        btn.addEventListener('click', closeModal);
    });

    // Close modal when clicking on overlay background
    successModal.addEventListener('click', (e) => {
        if (e.target === successModal) {
            closeModal();
        }
    });

    // Focus trapping utility inside Modal dialog
    const trapFocus = (e) => {
        if (e.key === 'Tab') {
            const focusables = successModal.querySelectorAll('button, [tabindex="0"]');
            const firstFocusable = focusables[0];
            const lastFocusable = focusables[focusables.length - 1];

            if (e.shiftKey) { // Shift + Tab
                if (document.activeElement === firstFocusable) {
                    lastFocusable.focus();
                    e.preventDefault();
                }
            } else { // Tab
                if (document.activeElement === lastFocusable) {
                    firstFocusable.focus();
                    e.preventDefault();
                }
            }
        }
        if (e.key === 'Escape') {
            closeModal();
        }
    };


    /* ==========================================================================
       8. Floating Scroll to Top Action
       ========================================================================== */
    const scrollTopBtn = document.createElement('button');
    scrollTopBtn.id = 'scroll-top-btn';
    scrollTopBtn.className = 'scroll-top-btn';
    scrollTopBtn.setAttribute('aria-label', 'Scroll back to the top of the page');
    
    // Add SVG Arrow icon inside button
    scrollTopBtn.innerHTML = `
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <line x1="12" y1="19" x2="12" y2="5"/>
            <polyline points="5 12 12 5 19 12"/>
        </svg>
    `;
    document.body.appendChild(scrollTopBtn);

    const toggleScrollTopBtn = () => {
        if (window.scrollY > 400) {
            scrollTopBtn.classList.add('visible');
        } else {
            scrollTopBtn.classList.remove('visible');
        }
    };

    window.addEventListener('scroll', toggleScrollTopBtn, { passive: true });

    scrollTopBtn.addEventListener('click', () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });

});
