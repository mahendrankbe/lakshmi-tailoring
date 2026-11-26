/**
 * LAKSHMI'S TAILORING - CORE JAVASCRIPT
 * Interactions, Animations, Gallery Lightbox, EmailJS & Scroll Tracking
 */

document.addEventListener('DOMContentLoaded', () => {

    // ========================================================
    // 1. EmailJS Initialization & Form Handling
    // ========================================================
    if (typeof emailjs !== 'undefined') {
        emailjs.init("j12-qzSHIaOg4s-WQ");
    }

    const contactForm = document.getElementById('contactForm');
    const submitBtn = document.getElementById('submitBtn');

    if (contactForm) {
        contactForm.addEventListener('submit', function(event) {
            event.preventDefault();

            const nameInput = document.getElementById('name');
            const mobileInput = document.getElementById('mobile');
            const serviceSelect = document.getElementById('serviceSelect');
            const messageInput = document.getElementById('message');

            const nameVal = nameInput ? nameInput.value.trim() : '';
            const rawMobile = mobileInput ? mobileInput.value.trim() : '';
            const serviceVal = serviceSelect ? serviceSelect.value : 'General Inquiry';
            const messageVal = messageInput ? messageInput.value.trim() : '';

            // Clean phone digits (accept 10 digits or 10-12 digits with country code)
            const digits = rawMobile.replace(/\D/g, '');
            if (digits.length < 10) {
                showToast('⚠️ Please enter a valid 10-digit mobile number.', 'error');
                if (mobileInput) {
                    mobileInput.focus();
                    mobileInput.classList.add('input-error');
                    setTimeout(() => mobileInput.classList.remove('input-error'), 3000);
                }
                return;
            }

            const clean10Digits = digits.slice(-10);
            const formattedMobile = `+91 ${clean10Digits}`;
            const waLink = `https://wa.me/91${clean10Digits}`;
            const callLink = `tel:+91${clean10Digits}`;
            
            // Format current date and time
            const now = new Date();
            const timeString = now.toLocaleString('en-IN', {
                dateStyle: 'medium',
                timeStyle: 'short',
                timeZone: 'Asia/Kolkata'
            });

            // Composite message: guarantees that even templates that ONLY output {{message}}
            // will ALWAYS display the Mobile Number, Service, and formatted links clearly
            const compositeMessage = 
`━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📌 NEW TAILORING APPOINTMENT INQUIRY
━━━━━━━━━━━━━━━━━━━━━━━━━━━━
👤 Customer: ${nameVal}
📱 Mobile Number: ${formattedMobile}
👗 Service: ${serviceVal}
📅 Received: ${timeString}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📝 Requirements / Notes:
${messageVal}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━
⚡ Quick Actions:
👉 WhatsApp: ${waLink}
👉 Call: ${callLink}`;

            const btnText = submitBtn.querySelector('.btn-text');
            const originalText = btnText ? btnText.innerText : 'Send Message ✨';
            if (btnText) btnText.innerText = 'Sending Request... ⏳';
            submitBtn.disabled = true;

            // Template parameters covering all common variable names across EmailJS templates
            const templateParams = {
                name: nameVal,
                from_name: nameVal,
                mobile: formattedMobile,
                phone: formattedMobile,
                mobile_number: formattedMobile,
                contact_number: formattedMobile,
                phone_number: formattedMobile,
                service: serviceVal,
                service_name: serviceVal,
                notes: messageVal,
                requirement: messageVal,
                user_message: messageVal,
                message: compositeMessage,
                time: timeString,
                call_link: callLink,
                whatsapp_link: waLink
            };

            // Submit using EmailJS send
            emailjs.send('service_kedhv5b', 'template_jkjwqlj', templateParams)
                .then(function() {
                    showToast('🎉 Thank you! Your appointment request has been received. We will contact you shortly.', 'success');
                    contactForm.reset();
                    if (btnText) btnText.innerText = originalText;
                    submitBtn.disabled = false;
                }, function(error) {
                    console.error('EmailJS Error:', error);
                    showToast('⚠️ Could not send request right now. Please call or WhatsApp us directly at +91 8667441462.', 'error');
                    if (btnText) btnText.innerText = originalText;
                    submitBtn.disabled = false;
                });
        });
    }

    // Custom Toast Notification System
    function showToast(message, type = 'success') {
        const toast = document.getElementById('toastNotification');
        if (!toast) return;

        toast.textContent = message;
        toast.className = `toast-notification ${type} active`;

        setTimeout(() => {
            toast.classList.remove('active');
        }, 5000);
    }

    // ========================================================
    // Theme Toggle Functionality (Dark / Light Theme)
    // ========================================================
    const themeToggleBtn = document.getElementById('themeToggleBtn');
    const drawerThemeToggleBtn = document.getElementById('drawerThemeToggleBtn');

    function updateTheme(newTheme, showNotice = true) {
        document.documentElement.setAttribute('data-theme', newTheme);
        try {
            localStorage.setItem('lakshmi_theme', newTheme);
        } catch(e) {}

        const isDark = newTheme === 'dark';
        const label = isDark ? 'Switch to Light Theme' : 'Switch to Dark Theme';

        if (themeToggleBtn) {
            themeToggleBtn.setAttribute('title', label);
            themeToggleBtn.setAttribute('aria-label', label);
        }
        if (drawerThemeToggleBtn) {
            drawerThemeToggleBtn.setAttribute('title', label);
            drawerThemeToggleBtn.setAttribute('aria-label', label);
        }

        if (showNotice) {
            showToast(isDark ? '🌙 Dark theme enabled' : '☀️ Light theme enabled', 'success');
        }
    }

    function toggleTheme() {
        const currentTheme = document.documentElement.getAttribute('data-theme') || 'light';
        const nextTheme = currentTheme === 'dark' ? 'light' : 'dark';
        updateTheme(nextTheme, true);
    }

    if (themeToggleBtn) {
        themeToggleBtn.addEventListener('click', toggleTheme);
    }
    if (drawerThemeToggleBtn) {
        drawerThemeToggleBtn.addEventListener('click', toggleTheme);
    }

    // Initialize labels based on current theme
    const initialTheme = document.documentElement.getAttribute('data-theme') || 'light';
    updateTheme(initialTheme, false);

    // Listen to OS system theme changes if user hasn't explicitly set a preference
    if (window.matchMedia) {
        window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', e => {
            if (!localStorage.getItem('lakshmi_theme')) {
                updateTheme(e.matches ? 'dark' : 'light', false);
            }
        });
    }

    // ========================================================
    // 2. Scroll Progress Bar & Sticky Header
    // ========================================================
    const scrollProgress = document.getElementById('scrollProgress');
    const mainHeader = document.getElementById('mainHeader');
    const backToTopBtn = document.getElementById('backToTopBtn');

    window.addEventListener('scroll', () => {
        const scrollTop = window.scrollY;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const scrollPercent = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;

        if (scrollProgress) {
            scrollProgress.style.width = `${scrollPercent}%`;
        }

        // Header Scrolled State
        if (mainHeader) {
            if (scrollTop > 40) {
                mainHeader.classList.add('scrolled');
            } else {
                mainHeader.classList.remove('scrolled');
            }
        }

        // Back to Top Button Visibility
        if (backToTopBtn) {
            if (scrollTop > 400) {
                backToTopBtn.classList.add('visible');
            } else {
                backToTopBtn.classList.remove('visible');
            }
        }

        // Scrollspy for active nav link
        updateActiveNavLink();
    });

    if (backToTopBtn) {
        backToTopBtn.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    // ========================================================
    // 3. Scrollspy Navigation
    // ========================================================
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-links .nav-link');

    function updateActiveNavLink() {
        const scrollY = window.pageYOffset;
        const headerOffset = 120;

        sections.forEach(current => {
            const sectionHeight = current.offsetHeight;
            const sectionTop = current.offsetTop - headerOffset;
            const sectionId = current.getAttribute('id');

            if (scrollY >= sectionTop && scrollY < sectionTop + sectionHeight) {
                navLinks.forEach(link => {
                    link.classList.remove('active');
                    if (link.getAttribute('href') === `#${sectionId}`) {
                        link.classList.add('active');
                    }
                });
            }
        });
    }

    // ========================================================
    // 4. Mobile Navigation Drawer
    // ========================================================
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const mobileDrawer = document.getElementById('mobileDrawer');
    const drawerOverlay = document.getElementById('drawerOverlay');
    const drawerCloseBtn = document.getElementById('drawerCloseBtn');
    const mobileLinks = document.querySelectorAll('.mobile-link');

    function openMobileDrawer() {
        mobileDrawer.classList.add('active');
        drawerOverlay.classList.add('active');
        mobileMenuBtn.classList.add('open');
        document.body.style.overflow = 'hidden';
    }

    function closeMobileDrawer() {
        mobileDrawer.classList.remove('active');
        drawerOverlay.classList.remove('active');
        mobileMenuBtn.classList.remove('open');
        document.body.style.overflow = '';
    }

    if (mobileMenuBtn) {
        mobileMenuBtn.addEventListener('click', () => {
            if (mobileDrawer.classList.contains('active')) {
                closeMobileDrawer();
            } else {
                openMobileDrawer();
            }
        });
    }

    if (drawerCloseBtn) drawerCloseBtn.addEventListener('click', closeMobileDrawer);
    if (drawerOverlay) drawerOverlay.addEventListener('click', closeMobileDrawer);

    mobileLinks.forEach(link => {
        link.addEventListener('click', () => {
            closeMobileDrawer();
        });
    });

    // ========================================================
    // 5. Intersection Observer for Scroll Reveals
    // ========================================================
    const revealElements = document.querySelectorAll('.reveal, .reveal-left, .reveal-right');

    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.12,
        rootMargin: '0px 0px -40px 0px'
    });

    revealElements.forEach(el => revealObserver.observe(el));

    // ========================================================
    // 6. Animated Stats Counter (Hero Section)
    // ========================================================
    const statNumbers = document.querySelectorAll('.stat-number');
    let counted = false;

    const statsObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !counted) {
                counted = true;
                statNumbers.forEach(stat => {
                    const target = parseInt(stat.getAttribute('data-target'), 10);
                    animateCounter(stat, target);
                });
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });

    const statsContainer = document.querySelector('.hero-stats-grid');
    if (statsContainer) {
        statsObserver.observe(statsContainer);
    }

    function animateCounter(element, target) {
        let count = 0;
        const duration = 1800; // ms
        const stepTime = 20;
        const steps = duration / stepTime;
        const increment = target / steps;

        const timer = setInterval(() => {
            count += increment;
            if (count >= target) {
                element.innerText = target.toLocaleString();
                clearInterval(timer);
            } else {
                element.innerText = Math.floor(count).toLocaleString();
            }
        }, stepTime);
    }

    // ========================================================
    // 7. Interactive FAQ Accordion
    // ========================================================
    const faqItems = document.querySelectorAll('.faq-item');

    faqItems.forEach(item => {
        const questionBtn = item.querySelector('.faq-question');
        const answer = item.querySelector('.faq-answer');

        questionBtn.addEventListener('click', () => {
            const isActive = item.classList.contains('active');

            // Close other items for single-active accordion
            faqItems.forEach(otherItem => {
                otherItem.classList.remove('active');
                otherItem.querySelector('.faq-answer').style.maxHeight = null;
            });

            if (!isActive) {
                item.classList.add('active');
                answer.style.maxHeight = answer.scrollHeight + 'px';
            }
        });
    });

    // ========================================================
    // 8. Gallery Filter Functionality
    // ========================================================
    const filterButtons = document.querySelectorAll('.filter-btn');
    const galleryItems = document.querySelectorAll('.gallery-item');

    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            filterButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const filterValue = btn.getAttribute('data-filter');

            galleryItems.forEach(item => {
                const category = item.getAttribute('data-category');

                if (filterValue === 'all' || category === filterValue) {
                    item.style.display = 'block';
                    setTimeout(() => {
                        item.style.opacity = '1';
                        item.style.transform = 'scale(1)';
                    }, 50);
                } else {
                    item.style.opacity = '0';
                    item.style.transform = 'scale(0.95)';
                    setTimeout(() => {
                        item.style.display = 'none';
                    }, 300);
                }
            });
        });
    });

    // ========================================================
    // 9. Gallery Lightbox Modal
    // ========================================================
    const galleryModal = document.getElementById('galleryModal');
    const modalImg = document.getElementById('modalImg');
    const modalCaption = document.getElementById('modalCaption');
    const modalClose = document.getElementById('modalClose');

    if (galleryModal) {
        galleryItems.forEach(item => {
            item.addEventListener('click', () => {
                const src = item.getAttribute('data-src');
                const caption = item.getAttribute('data-caption') || '';

                if (src && modalImg) {
                    modalImg.src = src;
                    if (modalCaption) modalCaption.textContent = caption;
                    galleryModal.classList.add('active');
                    document.body.style.overflow = 'hidden';
                }
            });
        });

        function closeModal() {
            galleryModal.classList.remove('active');
            document.body.style.overflow = '';
        }

        if (modalClose) modalClose.addEventListener('click', closeModal);

        galleryModal.addEventListener('click', (e) => {
            if (e.target === galleryModal) {
                closeModal();
            }
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && galleryModal.classList.contains('active')) {
                closeModal();
            }
        });
    }

    // ========================================================
    // 10. Service Inquiry Quick Select & Smooth Scroll
    // ========================================================
    const serviceInquireButtons = document.querySelectorAll('.service-inquire-btn');
    const serviceSelect = document.getElementById('serviceSelect');

    serviceInquireButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const serviceName = btn.getAttribute('data-service');

            if (serviceSelect && serviceName) {
                // Find matching option
                for (let i = 0; i < serviceSelect.options.length; i++) {
                    if (serviceSelect.options[i].value === serviceName || serviceSelect.options[i].text.includes(serviceName)) {
                        serviceSelect.selectedIndex = i;
                        break;
                    }
                }
            }

            const contactSection = document.getElementById('contact');
            if (contactSection) {
                contactSection.scrollIntoView({ behavior: 'smooth' });
                setTimeout(() => {
                    const nameInput = document.getElementById('name');
                    if (nameInput) nameInput.focus();
                }, 700);
            }
        });
    });

    // Global helper for smooth scroll to contact
    window.scrollToContact = function() {
        const contactSection = document.getElementById('contact');
        if (contactSection) {
            contactSection.scrollIntoView({ behavior: 'smooth' });
            setTimeout(() => {
                const nameInput = document.getElementById('name');
                if (nameInput) nameInput.focus();
            }, 600);
        }
    };

});
