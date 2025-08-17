/**
 * TECH BOARD 2025 - Main JavaScript Functions
 * Handles global functionality, animations, and common interactions
 */

// Global variables
let loadingOverlay;
let currentTheme = 'light';

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

/**
 * Initialize the application
 */
function initializeApp() {
    // Initialize loading overlay
    loadingOverlay = document.getElementById('loading-overlay');
    
    // Initialize theme
    initializeTheme();
    
    // Initialize animations
    initializeAnimations();
    
    // Initialize form validations
    initializeFormValidations();
    
    // Initialize tooltips and popovers
    initializeBootstrapComponents();
    
    // Initialize navigation
    initializeNavigation();
    
    // Initialize page-specific functionality
    initializePageSpecific();
    
    console.log('Tech Board 2025 initialized successfully');
}

/**
 * Theme management
 */
function initializeTheme() {
    // Check for saved theme preference or default to 'light'
    const savedTheme = localStorage.getItem('techboard-theme') || 'light';
    setTheme(savedTheme);
}

function setTheme(theme) {
    currentTheme = theme;
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('techboard-theme', theme);
    
    // Update theme toggle buttons if they exist
    const themeToggle = document.querySelector('[data-theme-toggle]');
    if (themeToggle) {
        themeToggle.textContent = theme === 'light' ? '🌙' : '☀️';
    }
}

function toggleTheme() {
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
}

/**
 * Loading overlay management
 */
function showLoading(message = 'Loading...') {
    if (loadingOverlay) {
        const loadingText = loadingOverlay.querySelector('.loading-text');
        if (loadingText) {
            loadingText.textContent = message;
        }
        loadingOverlay.style.display = 'flex';
        
        // Add paper flipping animation
        animatePaperFlip();
    }
}

function hideLoading() {
    if (loadingOverlay) {
        loadingOverlay.style.display = 'none';
    }
}

function animatePaperFlip() {
    const papers = document.querySelectorAll('.paper');
    papers.forEach((paper, index) => {
        paper.style.animationDelay = `${index * 0.3}s`;
    });
}

/**
 * Animation management
 */
function initializeAnimations() {
    // Intersection Observer for scroll animations
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate-in');
            }
        });
    }, observerOptions);
    
    // Observe elements with animation classes
    document.querySelectorAll('.animate-on-scroll').forEach(el => {
        observer.observe(el);
    });
    
    // Add hover effects to cards
    initializeCardAnimations();
    
    // Initialize floating elements
    initializeFloatingElements();
}

function initializeCardAnimations() {
    const cards = document.querySelectorAll('.card, .test-card, .stat-card, .benefit-card, .quick-action-btn');
    
    cards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-5px)';
            this.style.boxShadow = '0 20px 25px -5px rgba(0, 0, 0, 0.1)';
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0)';
            this.style.boxShadow = '';
        });
    });
}

function initializeFloatingElements() {
    const floatingElements = document.querySelectorAll('.grade-card');
    
    floatingElements.forEach((element, index) => {
        // Add random floating animation with different delays
        const delay = index * 1000;
        const duration = 3000 + (Math.random() * 2000);
        
        setInterval(() => {
            const randomY = Math.random() * 20 - 10;
            const randomX = Math.random() * 10 - 5;
            
            element.style.transform = `translate(${randomX}px, ${randomY}px)`;
            
            setTimeout(() => {
                element.style.transform = 'translate(0, 0)';
            }, duration / 2);
        }, duration);
    });
}

/**
 * Form validation management
 */
function initializeFormValidations() {
    // Bootstrap form validation
    const forms = document.querySelectorAll('.needs-validation');
    
    Array.from(forms).forEach(form => {
        form.addEventListener('submit', function(event) {
            if (!form.checkValidity()) {
                event.preventDefault();
                event.stopPropagation();
                
                // Show first invalid field
                const firstInvalid = form.querySelector(':invalid');
                if (firstInvalid) {
                    firstInvalid.focus();
                    showToast('Please fill in all required fields correctly', 'error');
                }
            }
            form.classList.add('was-validated');
        });
    });
    
    // Real-time validation for specific fields
    initializeFieldValidations();
}

function initializeFieldValidations() {
    // Roll number validation
    const rollNoInputs = document.querySelectorAll('input[name="roll_no"]');
    rollNoInputs.forEach(input => {
        input.addEventListener('input', function() {
            const value = parseInt(this.value);
            if (value < 1 || value > 100) {
                this.setCustomValidity('Roll number must be between 1 and 100');
            } else {
                this.setCustomValidity('');
            }
        });
    });
    
    // Password confirmation validation
    const confirmPasswordInputs = document.querySelectorAll('input[name="confirm_password"]');
    confirmPasswordInputs.forEach(input => {
        input.addEventListener('input', function() {
            const password = document.querySelector('input[name="password"]').value;
            if (this.value !== password) {
                this.setCustomValidity('Passwords do not match');
            } else {
                this.setCustomValidity('');
            }
        });
    });
}

/**
 * Bootstrap components initialization
 */
function initializeBootstrapComponents() {
    // Initialize tooltips
    const tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'));
    tooltipTriggerList.map(function(tooltipTriggerEl) {
        return new bootstrap.Tooltip(tooltipTriggerEl);
    });
    
    // Initialize popovers
    const popoverTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="popover"]'));
    popoverTriggerList.map(function(popoverTriggerEl) {
        return new bootstrap.Popover(popoverTriggerEl);
    });
    
    // Initialize offcanvas
    const offcanvasElementList = [].slice.call(document.querySelectorAll('.offcanvas'));
    offcanvasElementList.map(function(offcanvasEl) {
        return new bootstrap.Offcanvas(offcanvasEl);
    });
}

/**
 * Navigation management
 */
function initializeNavigation() {
    // Active page highlighting
    highlightActivePage();
    
    // Mobile navigation toggle
    initializeMobileNavigation();
    
    // Smooth scrolling for anchor links
    initializeSmoothScrolling();
}

function highlightActivePage() {
    const currentPath = window.location.pathname;
    const navLinks = document.querySelectorAll('.navbar-nav .nav-link');
    
    navLinks.forEach(link => {
        if (link.getAttribute('href') === currentPath) {
            link.classList.add('active');
        }
    });
}

function initializeMobileNavigation() {
    const navbarToggler = document.querySelector('.navbar-toggler');
    const navbarCollapse = document.querySelector('.navbar-collapse');
    
    if (navbarToggler && navbarCollapse) {
        // Close mobile menu when clicking on links
        const navLinks = navbarCollapse.querySelectorAll('.nav-link');
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                if (window.innerWidth < 992) {
                    bootstrap.Collapse.getInstance(navbarCollapse)?.hide();
                }
            });
        });
    }
}

function initializeSmoothScrolling() {
    const anchorLinks = document.querySelectorAll('a[href^="#"]');
    
    anchorLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            const targetId = this.getAttribute('href');
            const targetElement = document.querySelector(targetId);
            
            if (targetElement) {
                e.preventDefault();
                targetElement.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

/**
 * Page-specific functionality
 */
function initializePageSpecific() {
    const path = window.location.pathname;
    
    if (path.includes('/student/dashboard')) {
        initializeStudentDashboard();
    } else if (path.includes('/admin/dashboard')) {
        initializeAdminDashboard();
    } else if (path.includes('/quiz/')) {
        initializeQuizInterface();
    } else if (path === '/') {
        initializeHomePage();
    }
}

function initializeStudentDashboard() {
    // Animate stats counters
    animateCounters();
    
    // Initialize progress circles
    initializeProgressCircles();
    
    // Auto-refresh for real-time updates
    startAutoRefresh();
}

function initializeAdminDashboard() {
    // Initialize charts if Chart.js is available
    if (typeof Chart !== 'undefined') {
        initializeAdminCharts();
    }
    
    // Initialize data tables
    initializeDataTables();
    
    // Real-time statistics updates
    startStatsRefresh();
}

function initializeQuizInterface() {
    // This will be handled by quiz.js
    console.log('Quiz interface initialization handled by quiz.js');
}

function initializeHomePage() {
    // Initialize hero animations
    initializeHeroAnimations();
    
    // Initialize benefit cards animations
    initializeBenefitAnimations();
}

/**
 * Utility functions
 */
function animateCounters() {
    const counters = document.querySelectorAll('.counter, .stat-number');
    
    counters.forEach(counter => {
        const target = parseInt(counter.textContent.replace(/[^\d]/g, ''));
        const duration = 2000;
        const step = target / (duration / 16);
        let current = 0;
        
        const timer = setInterval(() => {
            current += step;
            if (current >= target) {
                current = target;
                clearInterval(timer);
            }
            counter.textContent = Math.floor(current);
        }, 16);
    });
}

function initializeProgressCircles() {
    const progressCircles = document.querySelectorAll('.progress-circle');
    
    progressCircles.forEach(circle => {
        const percentage = circle.dataset.percentage || 0;
        animateProgressCircle(circle, percentage);
    });
}

function animateProgressCircle(circle, percentage) {
    const radius = circle.r.baseVal.value;
    const circumference = radius * 2 * Math.PI;
    const offset = circumference - (percentage / 100) * circumference;
    
    circle.style.strokeDasharray = circumference;
    circle.style.strokeDashoffset = circumference;
    
    setTimeout(() => {
        circle.style.strokeDashoffset = offset;
    }, 100);
}

function startAutoRefresh() {
    // Refresh dashboard data every 5 minutes
    setInterval(() => {
        refreshDashboardData();
    }, 300000);
}

function refreshDashboardData() {
    // This would typically make AJAX calls to refresh data
    console.log('Refreshing dashboard data...');
    
    // Show subtle loading indicator
    showToast('Refreshing data...', 'info', 2000);
}

function startStatsRefresh() {
    // Refresh admin stats every 2 minutes
    setInterval(() => {
        refreshAdminStats();
    }, 120000);
}

function refreshAdminStats() {
    console.log('Refreshing admin statistics...');
}

function initializeHeroAnimations() {
    const heroElements = document.querySelectorAll('.hero-content > *');
    
    heroElements.forEach((element, index) => {
        element.style.opacity = '0';
        element.style.transform = 'translateY(30px)';
        
        setTimeout(() => {
            element.style.transition = 'all 0.6s ease-out';
            element.style.opacity = '1';
            element.style.transform = 'translateY(0)';
        }, index * 200);
    });
}

function initializeBenefitAnimations() {
    const benefitCards = document.querySelectorAll('.benefit-card');
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry, index) => {
            if (entry.isIntersecting) {
                setTimeout(() => {
                    entry.target.style.transform = 'translateY(0)';
                    entry.target.style.opacity = '1';
                }, index * 100);
            }
        });
    });
    
    benefitCards.forEach(card => {
        card.style.transform = 'translateY(30px)';
        card.style.opacity = '0';
        card.style.transition = 'all 0.6s ease-out';
        observer.observe(card);
    });
}

/**
 * Toast notification system
 */
function showToast(message, type = 'info', duration = 5000) {
    const toastContainer = getOrCreateToastContainer();
    const toastId = 'toast-' + Date.now();
    
    const toastHTML = `
        <div id="${toastId}" class="toast align-items-center text-bg-${type} border-0" role="alert">
            <div class="d-flex">
                <div class="toast-body">
                    <i class="fas fa-${getToastIcon(type)} me-2"></i>
                    ${message}
                </div>
                <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
            </div>
        </div>
    `;
    
    toastContainer.insertAdjacentHTML('beforeend', toastHTML);
    
    const toastElement = document.getElementById(toastId);
    const toast = new bootstrap.Toast(toastElement, { delay: duration });
    toast.show();
    
    // Remove toast element after it's hidden
    toastElement.addEventListener('hidden.bs.toast', () => {
        toastElement.remove();
    });
}

function getOrCreateToastContainer() {
    let container = document.querySelector('.toast-container');
    
    if (!container) {
        container = document.createElement('div');
        container.className = 'toast-container position-fixed bottom-0 end-0 p-3';
        container.style.zIndex = '9999';
        document.body.appendChild(container);
    }
    
    return container;
}

function getToastIcon(type) {
    const icons = {
        'success': 'check-circle',
        'error': 'exclamation-circle',
        'warning': 'exclamation-triangle',
        'info': 'info-circle',
        'danger': 'times-circle'
    };
    return icons[type] || 'info-circle';
}

/**
 * Utility functions for other scripts
 */
window.TechBoard = {
    showLoading,
    hideLoading,
    showToast,
    toggleTheme,
    animateCounters,
    
    // API helper functions
    makeRequest: async function(url, options = {}) {
        try {
            showLoading('Processing...');
            const response = await fetch(url, {
                headers: {
                    'Content-Type': 'application/json',
                    ...options.headers
                },
                ...options
            });
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const data = await response.json();
            return data;
        } catch (error) {
            console.error('Request failed:', error);
            showToast('Request failed: ' + error.message, 'error');
            throw error;
        } finally {
            hideLoading();
        }
    },
    
    // Form helpers
    serializeForm: function(form) {
        const formData = new FormData(form);
        const data = {};
        for (let [key, value] of formData.entries()) {
            data[key] = value;
        }
        return data;
    },
    
    // Storage helpers
    storage: {
        set: function(key, value) {
            localStorage.setItem(`techboard-${key}`, JSON.stringify(value));
        },
        get: function(key) {
            const item = localStorage.getItem(`techboard-${key}`);
            return item ? JSON.parse(item) : null;
        },
        remove: function(key) {
            localStorage.removeItem(`techboard-${key}`);
        }
    }
};

// Handle page navigation loading
window.addEventListener('beforeunload', function() {
    showLoading('Loading...');
});

// Handle page errors
window.addEventListener('error', function(event) {
    console.error('Page error:', event.error);
    showToast('An error occurred. Please refresh the page.', 'error');
});

// Handle unhandled promise rejections
window.addEventListener('unhandledrejection', function(event) {
    console.error('Unhandled promise rejection:', event.reason);
    showToast('An unexpected error occurred.', 'error');
});

// Performance monitoring
if ('performance' in window) {
    window.addEventListener('load', function() {
        setTimeout(() => {
            const perfData = performance.getEntriesByType('navigation')[0];
            console.log(`Page load time: ${perfData.loadEventEnd - perfData.fetchStart}ms`);
        }, 0);
    });
}

console.log('Tech Board 2025 main.js loaded successfully');
