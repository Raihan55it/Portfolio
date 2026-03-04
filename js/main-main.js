/**
 * Header Navigation Functionality
 * Handles mobile menu, active section highlighting, scroll effects, and accessibility
 */

// Wait for DOM to be fully loaded
document.addEventListener('DOMContentLoaded', function() {
  // Cache DOM elements for better performance
  const elements = {
    // Header elements
    header: document.querySelector('.site-header'),
    nameHero: document.querySelector('.name-hero'),
    heroSection: document.getElementById('hero'),
    
    // Navigation elements
    navLinks: document.querySelectorAll('.nav-link'),
    mobileNavLinks: document.querySelectorAll('.mobile-nav-link'),
    
    // Mobile menu elements
    mobileMenuBtn: document.querySelector('.mobile-menu-btn'),
    mobileMenu: document.querySelector('.mobile-menu'),
    
    // All navigation links (desktop + mobile)
    allNavLinks: document.querySelectorAll('a[href^="#"]')
  };

  // State management
  const state = {
    isMobileMenuOpen: false,
    lastScrollY: 0,
    scrollDirection: 'down'
  };

  /**
   * Initialize all header functionality
   */
  function initHeader() {
    initMobileMenu();
    initActiveSectionHighlighting();
    initScrollEffects();
    initSmoothScrolling();
    initKeyboardNavigation();
    initAccessibility();
  }

  /**
   * Mobile Menu Functionality
   */
  function initMobileMenu() {
    if (!elements.mobileMenuBtn || !elements.mobileMenu) return;

    // Toggle mobile menu
    elements.mobileMenuBtn.addEventListener('click', toggleMobileMenu);
    
    // Close mobile menu when clicking on a link
    elements.mobileNavLinks.forEach(link => {
      link.addEventListener('click', () => closeMobileMenu());
    });

    // Close mobile menu when clicking outside
    document.addEventListener('click', (e) => {
      if (state.isMobileMenuOpen && 
          !elements.mobileMenuBtn.contains(e.target) && 
          !elements.mobileMenu.contains(e.target)) {
        closeMobileMenu();
      }
    });

    // Handle escape key to close mobile menu
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && state.isMobileMenuOpen) {
        closeMobileMenu();
      }
    });
  }

  function toggleMobileMenu() {
    if (state.isMobileMenuOpen) {
      closeMobileMenu();
    } else {
      openMobileMenu();
    }
  }

  function openMobileMenu() {
    state.isMobileMenuOpen = true;
    elements.mobileMenu.classList.add('open');
    elements.mobileMenuBtn.classList.add('open');
    elements.mobileMenuBtn.setAttribute('aria-expanded', 'true');
    elements.mobileMenu.setAttribute('aria-hidden', 'false');
    
    // Trap focus within mobile menu
    focusTrap(elements.mobileMenu);
    
    // Prevent body scroll
    document.body.style.overflow = 'hidden';
  }

  function closeMobileMenu() {
    state.isMobileMenuOpen = false;
    elements.mobileMenu.classList.remove('open');
    elements.mobileMenuBtn.classList.remove('open');
    elements.mobileMenuBtn.setAttribute('aria-expanded', 'false');
    elements.mobileMenu.setAttribute('aria-hidden', 'true');
    
    // Restore body scroll
    document.body.style.overflow = '';
    
    // Return focus to menu button
    elements.mobileMenuBtn.focus();
  }

  /**
   * Active Section Highlighting
   */
  function initActiveSectionHighlighting() {
    const sections = document.querySelectorAll('section[id]');
    
    // Use Intersection Observer for better performance
    const observerOptions = {
      root: null,
      rootMargin: '-20% 0px -70% 0px', // Trigger when section is 20% from top
      threshold: 0
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const sectionId = entry.target.id;
          updateActiveNavLink(sectionId);
        }
      });
    }, observerOptions);

    // Observe all sections
    sections.forEach(section => observer.observe(section));
  }

  function updateActiveNavLink(activeSectionId) {
    // Update desktop navigation
    elements.navLinks.forEach(link => {
      const href = link.getAttribute('href');
      if (href === `#${activeSectionId}`) {
        link.setAttribute('aria-current', 'true');
        link.classList.add('active');
      } else {
        link.setAttribute('aria-current', 'false');
        link.classList.remove('active');
      }
    });

    // Update mobile navigation
    elements.mobileNavLinks.forEach(link => {
      const href = link.getAttribute('href');
      if (href === `#${activeSectionId}`) {
        link.setAttribute('aria-current', 'true');
        link.classList.add('active');
      } else {
        link.setAttribute('aria-current', 'false');
        link.classList.remove('active');
      }
    });
  }

  /**
   * Scroll Effects
   */
  function initScrollEffects() {
    // Show/hide name in header when scrolling
    function updateNameVisibility() {
      if (!elements.heroSection || !elements.nameHero) return;

      const heroBottom = elements.heroSection.getBoundingClientRect().bottom;
      
      if (heroBottom <= 100) {
        elements.nameHero.classList.add('show');
      } else {
        elements.nameHero.classList.remove('show');
      }
    }

    // Hide/show header on scroll
    function updateHeaderVisibility() {
      const currentScrollY = window.scrollY;
      
      if (currentScrollY > state.lastScrollY) {
        // Scrolling down
        state.scrollDirection = 'down';
        if (currentScrollY > 100) {
          elements.header?.classList.add('header-hidden');
        }
      } else {
        // Scrolling up
        state.scrollDirection = 'up';
        elements.header?.classList.remove('header-hidden');
      }
      
      state.lastScrollY = currentScrollY;
      updateNameVisibility();
    }

    // Throttle scroll events for better performance
    let scrollTimeout;
    function throttledScrollHandler() {
      if (scrollTimeout) {
        return;
      }
      scrollTimeout = setTimeout(() => {
        updateHeaderVisibility();
        scrollTimeout = null;
      }, 16); // ~60fps
    }

    window.addEventListener('scroll', throttledScrollHandler, { passive: true });
    
    // Initial update
    updateNameVisibility();
  }

  /**
   * Smooth Scrolling for Navigation Links
   */
  function initSmoothScrolling() {
    elements.allNavLinks.forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        
        const targetId = link.getAttribute('href').substring(1);
        const targetElement = document.getElementById(targetId);
        
        if (targetElement) {
          const headerHeight = elements.header?.offsetHeight || 0;
          const targetPosition = targetElement.offsetTop - headerHeight - 20; // 20px offset
          
          window.scrollTo({
            top: targetPosition,
            behavior: 'smooth'
          });
        }
      });
    });
  }

  /**
   * Keyboard Navigation
   */
  function initKeyboardNavigation() {
    // Add keyboard support for navigation
    document.addEventListener('keydown', (e) => {
      // Alt + H for home
      if (e.altKey && e.key === 'h') {
        e.preventDefault();
        document.getElementById('hero')?.scrollIntoView({ behavior: 'smooth' });
      }
      
      // Alt + P for projects
      if (e.altKey && e.key === 'p') {
        e.preventDefault();
        document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' });
      }
      
      // Alt + S for skills
      if (e.altKey && e.key === 's') {
        e.preventDefault();
        document.getElementById('skills')?.scrollIntoView({ behavior: 'smooth' });
      }
      
      // Alt + C for contact
      if (e.altKey && e.key === 'c') {
        e.preventDefault();
        document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
      }
    });
  }

  /**
   * Accessibility Improvements
   */
  function initAccessibility() {
    // Add focus management
    elements.allNavLinks.forEach(link => {
      link.addEventListener('focus', () => {
        link.classList.add('focused');
      });
      
      link.addEventListener('blur', () => {
        link.classList.remove('focused');
      });
    });

    // Announce page changes to screen readers
    function announceSectionChange(sectionName) {
      const announcement = document.createElement('div');
      announcement.setAttribute('role', 'status');
      announcement.setAttribute('aria-live', 'polite');
      announcement.className = 'sr-only';
      announcement.textContent = `Navigated to ${sectionName} section`;
      document.body.appendChild(announcement);
      
      setTimeout(() => {
        document.body.removeChild(announcement);
      }, 1000);
    }

    // Announce when sections become visible
    const sections = document.querySelectorAll('section[id]');
    const sectionObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const sectionName = entry.target.querySelector('h2')?.textContent || entry.target.id;
          announceSectionChange(sectionName);
        }
      });
    }, { threshold: 0.5 });

    sections.forEach(section => sectionObserver.observe(section));
  }

  /**
   * Focus Trap Utility for Mobile Menu
   */
  function focusTrap(container) {
    const focusableElements = container.querySelectorAll(
      'a, button, input, textarea, select, [tabindex]:not([tabindex="-1"])'
    );
    const firstFocusable = focusableElements[0];
    const lastFocusable = focusableElements[focusableElements.length - 1];

    function trapFocus(e) {
      if (e.key === 'Tab') {
        if (e.shiftKey) {
          if (document.activeElement === firstFocusable) {
            e.preventDefault();
            lastFocusable?.focus();
          }
        } else {
          if (document.activeElement === lastFocusable) {
            e.preventDefault();
            firstFocusable?.focus();
          }
        }
      }
    }

    container.addEventListener('keydown', trapFocus);
    
    // Return focus to first element
    firstFocusable?.focus();
  }

  // Initialize all header functionality
  initHeader();

  // Expose some functions for debugging
  window.headerNavigation = {
    openMobileMenu,
    closeMobileMenu,
    state
  };
});