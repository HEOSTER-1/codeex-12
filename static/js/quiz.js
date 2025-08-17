/**
 * TECH BOARD 2025 - Quiz Interface JavaScript
 * Handles quiz functionality, timer, navigation, and submission
 */

class QuizManager {
    constructor() {
        this.currentQuestion = 1;
        this.totalQuestions = 0;
        this.timeRemaining = 0;
        this.sessionId = null;
        this.timerInterval = null;
        this.warningShown = false;
        this.autoSaveInterval = null;
        this.questions = [];
        this.answers = {};
        this.isSubmitting = false;
        
        this.init();
    }
    
    init() {
        // Initialize quiz if on quiz page
        if (window.location.pathname.includes('/quiz/')) {
            this.initializeQuiz();
        }
    }
    
    initializeQuiz() {
        // Get quiz data from page
        this.extractQuizData();
        
        // Initialize timer
        this.initializeTimer();
        
        // Initialize navigation
        this.initializeNavigation();
        
        // Initialize auto-save
        this.initializeAutoSave();
        
        // Initialize keyboard shortcuts
        this.initializeKeyboardShortcuts();
        
        // Initialize page visibility handling
        this.initializeVisibilityHandling();
        
        // Initialize option handling
        this.initializeOptionHandling();
        
        // Prevent page reload/navigation
        this.preventAccidentalNavigation();
        
        console.log('Quiz initialized successfully');
    }
    
    extractQuizData() {
        // Extract data from page elements
        const currentQuestionElement = document.getElementById('current-question');
        const timeRemainingElement = document.getElementById('time-remaining');
        const questionCards = document.querySelectorAll('.question-card');
        
        if (currentQuestionElement) {
            this.currentQuestion = parseInt(currentQuestionElement.textContent) || 1;
        }
        
        if (timeRemainingElement) {
            const timeText = timeRemainingElement.textContent;
            const [minutes, seconds] = timeText.split(':').map(Number);
            this.timeRemaining = (minutes * 60) + seconds;
        }
        
        this.totalQuestions = questionCards.length;
        
        // Extract session ID from URL or page data
        const urlParts = window.location.pathname.split('/');
        this.sessionId = urlParts[urlParts.length - 1];
        
        // Extract existing answers
        this.extractExistingAnswers();
    }
    
    extractExistingAnswers() {
        const radioInputs = document.querySelectorAll('.option-radio:checked');
        radioInputs.forEach(input => {
            const questionId = this.getQuestionIdFromInput(input);
            if (questionId) {
                this.answers[questionId] = input.value;
            }
        });
    }
    
    getQuestionIdFromInput(input) {
        const name = input.name;
        const match = name.match(/question_(\d+)/);
        return match ? match[1] : null;
    }
    
    initializeTimer() {
        if (this.timeRemaining <= 0) return;
        
        this.updateTimerDisplay();
        
        this.timerInterval = setInterval(() => {
            this.timeRemaining--;
            this.updateTimerDisplay();
            
            // Show warning at 5 minutes
            if (this.timeRemaining === 300 && !this.warningShown) {
                this.showTimeWarning();
            }
            
            // Auto-submit when time runs out
            if (this.timeRemaining <= 0) {
                this.handleTimeUp();
            }
        }, 1000);
    }
    
    updateTimerDisplay() {
        const minutes = Math.floor(this.timeRemaining / 60);
        const seconds = this.timeRemaining % 60;
        const display = document.getElementById('time-remaining');
        
        if (display) {
            display.textContent = `${minutes}:${seconds.toString().padStart(2, '0')}`;
        }
        
        // Update timer styling based on remaining time
        const timerDisplay = document.getElementById('timer-display');
        if (timerDisplay) {
            timerDisplay.classList.remove('timer-warning', 'timer-danger');
            
            if (this.timeRemaining <= 300) { // 5 minutes
                timerDisplay.classList.add('timer-warning');
            }
            if (this.timeRemaining <= 60) { // 1 minute
                timerDisplay.classList.add('timer-danger');
            }
        }
    }
    
    showTimeWarning() {
        this.warningShown = true;
        const modal = new bootstrap.Modal(document.getElementById('timeWarningModal'));
        modal.show();
        
        // Auto-hide after 5 seconds
        setTimeout(() => {
            modal.hide();
        }, 5000);
        
        // Show toast notification
        if (window.TechBoard) {
            window.TechBoard.showToast('⚠️ Only 5 minutes remaining!', 'warning', 10000);
        }
    }
    
    handleTimeUp() {
        clearInterval(this.timerInterval);
        
        // Show time up message
        this.showAlert('Time is up! Your quiz will be submitted automatically.', 'warning');
        
        // Auto-submit after 3 seconds
        setTimeout(() => {
            this.submitQuiz(true);
        }, 3000);
    }
    
    initializeNavigation() {
        // Previous/Next button handlers
        const prevBtn = document.getElementById('prev-btn');
        const nextBtn = document.getElementById('next-btn');
        const submitBtn = document.getElementById('submit-btn');
        
        if (prevBtn) {
            prevBtn.addEventListener('click', () => this.previousQuestion());
        }
        
        if (nextBtn) {
            nextBtn.addEventListener('click', () => this.nextQuestion());
        }
        
        if (submitBtn) {
            submitBtn.addEventListener('click', () => this.showSubmitConfirmation());
        }
        
        // Question navigator buttons
        const navButtons = document.querySelectorAll('.question-nav-btn');
        navButtons.forEach((btn, index) => {
            btn.addEventListener('click', () => this.goToQuestion(index + 1));
        });
        
        // Update navigation state
        this.updateNavigationButtons();
    }
    
    previousQuestion() {
        if (this.currentQuestion > 1) {
            this.goToQuestion(this.currentQuestion - 1);
        }
    }
    
    nextQuestion() {
        if (this.currentQuestion < this.totalQuestions) {
            this.goToQuestion(this.currentQuestion + 1);
        }
    }
    
    goToQuestion(questionNum) {
        if (questionNum < 1 || questionNum > this.totalQuestions) return;
        
        // Hide current question
        const currentCard = document.getElementById(`question-${this.currentQuestion}`);
        if (currentCard) {
            currentCard.style.display = 'none';
        }
        
        // Show target question
        const targetCard = document.getElementById(`question-${questionNum}`);
        if (targetCard) {
            targetCard.style.display = 'block';
            targetCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
        
        // Update navigation state
        this.updateActiveNavButton(questionNum);
        this.currentQuestion = questionNum;
        this.updateNavigationButtons();
        this.updateProgressBar();
        this.updateCurrentQuestionDisplay();
        
        // Track question visit time
        this.trackQuestionVisit(questionNum);
    }
    
    updateActiveNavButton(questionNum) {
        // Remove active class from all nav buttons
        document.querySelectorAll('.question-nav-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        
        // Add active class to current button
        const activeBtn = document.getElementById(`nav-btn-${questionNum}`);
        if (activeBtn) {
            activeBtn.classList.add('active');
        }
    }
    
    updateNavigationButtons() {
        const prevBtn = document.getElementById('prev-btn');
        const nextBtn = document.getElementById('next-btn');
        const submitBtn = document.getElementById('submit-btn');
        
        if (prevBtn) {
            prevBtn.disabled = (this.currentQuestion === 1);
        }
        
        if (nextBtn && submitBtn) {
            if (this.currentQuestion === this.totalQuestions) {
                nextBtn.style.display = 'none';
                submitBtn.style.display = 'inline-block';
            } else {
                nextBtn.style.display = 'inline-block';
                submitBtn.style.display = 'none';
            }
        }
    }
    
    updateProgressBar() {
        const progressBar = document.getElementById('progress-bar');
        if (progressBar) {
            const percentage = (this.currentQuestion / this.totalQuestions) * 100;
            progressBar.style.width = percentage + '%';
        }
    }
    
    updateCurrentQuestionDisplay() {
        const currentQuestionElement = document.getElementById('current-question');
        if (currentQuestionElement) {
            currentQuestionElement.textContent = this.currentQuestion;
        }
    }
    
    trackQuestionVisit(questionNum) {
        const timestamp = Date.now();
        const visitKey = `question_${questionNum}_visit`;
        
        if (window.TechBoard && window.TechBoard.storage) {
            window.TechBoard.storage.set(visitKey, timestamp);
        }
    }
    
    initializeAutoSave() {
        // Auto-save every 30 seconds
        this.autoSaveInterval = setInterval(() => {
            this.saveProgress();
        }, 30000);
    }
    
    saveProgress() {
        const progressData = {
            currentQuestion: this.currentQuestion,
            answers: this.answers,
            timeRemaining: this.timeRemaining,
            timestamp: Date.now()
        };
        
        if (window.TechBoard && window.TechBoard.storage) {
            window.TechBoard.storage.set(`quiz_progress_${this.sessionId}`, progressData);
        }
    }
    
    initializeKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            // Only handle shortcuts if not typing in an input
            if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
            
            switch(e.key) {
                case 'ArrowLeft':
                    e.preventDefault();
                    this.previousQuestion();
                    break;
                case 'ArrowRight':
                    e.preventDefault();
                    this.nextQuestion();
                    break;
                case '1':
                case '2':
                case '3':
                case '4':
                    e.preventDefault();
                    this.selectOption(['A', 'B', 'C', 'D'][parseInt(e.key) - 1]);
                    break;
                case 'Enter':
                    if (e.ctrlKey && this.currentQuestion === this.totalQuestions) {
                        e.preventDefault();
                        this.showSubmitConfirmation();
                    }
                    break;
            }
        });
    }
    
    selectOption(option) {
        const currentQuestionCard = document.getElementById(`question-${this.currentQuestion}`);
        if (currentQuestionCard) {
            const radioInput = currentQuestionCard.querySelector(`input[value="${option}"]`);
            if (radioInput) {
                radioInput.checked = true;
                radioInput.dispatchEvent(new Event('change'));
            }
        }
    }
    
    initializeVisibilityHandling() {
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                // Page is hidden - user might be trying to cheat
                this.handleSuspiciousActivity('Page hidden during quiz');
            } else {
                // Page is visible again
                this.handlePageVisible();
            }
        });
        
        // Handle window blur/focus
        window.addEventListener('blur', () => {
            this.handleSuspiciousActivity('Window lost focus during quiz');
        });
        
        window.addEventListener('focus', () => {
            this.handlePageVisible();
        });
    }
    
    handleSuspiciousActivity(activity) {
        console.warn('Suspicious activity detected:', activity);
        
        // Log the activity (in a real app, this would be sent to the server)
        const activityLog = {
            activity: activity,
            timestamp: Date.now(),
            question: this.currentQuestion,
            timeRemaining: this.timeRemaining
        };
        
        // Store locally for now
        if (window.TechBoard && window.TechBoard.storage) {
            const logs = window.TechBoard.storage.get('activity_logs') || [];
            logs.push(activityLog);
            window.TechBoard.storage.set('activity_logs', logs);
        }
        
        // Show warning to user
        this.showAlert('⚠️ Focus on your quiz! Switching tabs or windows is not allowed.', 'warning');
    }
    
    handlePageVisible() {
        // Page is visible again - refresh timer display
        this.updateTimerDisplay();
    }
    
    initializeOptionHandling() {
        const optionInputs = document.querySelectorAll('.option-radio');
        
        optionInputs.forEach(input => {
            input.addEventListener('change', (e) => {
                this.handleAnswerSelection(e.target);
            });
        });
        
        // Handle option card clicks
        const optionCards = document.querySelectorAll('.option-card');
        optionCards.forEach(card => {
            card.addEventListener('click', () => {
                const radioInput = card.querySelector('.option-radio');
                if (radioInput) {
                    radioInput.checked = true;
                    radioInput.dispatchEvent(new Event('change'));
                }
            });
        });
    }
    
    handleAnswerSelection(input) {
        const questionId = this.getQuestionIdFromInput(input);
        const selectedAnswer = input.value;
        
        if (questionId) {
            // Update local answers
            this.answers[questionId] = selectedAnswer;
            
            // Update visual feedback
            this.updateOptionVisuals(input);
            this.updateQuestionStatus(questionId, selectedAnswer);
            
            // Save answer to server
            this.saveAnswer(questionId, selectedAnswer);
            
            // Update answer count
            this.updateAnswerCount();
        }
    }
    
    updateOptionVisuals(selectedInput) {
        // Remove selected class from all options in this question
        const questionCard = selectedInput.closest('.question-card');
        if (questionCard) {
            questionCard.querySelectorAll('.option-card').forEach(card => {
                card.classList.remove('selected');
            });
            
            // Add selected class to chosen option
            const selectedCard = selectedInput.closest('.option-card');
            if (selectedCard) {
                selectedCard.classList.add('selected');
            }
        }
    }
    
    updateQuestionStatus(questionId, selectedAnswer) {
        // Find which question number this is
        const questionCards = document.querySelectorAll('.question-card');
        questionCards.forEach((card, index) => {
            const radioInputs = card.querySelectorAll('.option-radio');
            const matchingInput = Array.from(radioInputs).find(input => 
                this.getQuestionIdFromInput(input) === questionId
            );
            
            if (matchingInput) {
                const navBtn = document.getElementById(`nav-btn-${index + 1}`);
                if (navBtn) {
                    navBtn.classList.remove('unanswered');
                    navBtn.classList.add('answered');
                }
            }
        });
    }
    
    async saveAnswer(questionId, selectedAnswer) {
        try {
            const formData = new FormData();
            formData.append('session_id', this.sessionId);
            formData.append('question_id', questionId);
            formData.append('selected_answer', selectedAnswer);
            
            const response = await fetch('/student/save_answer', {
                method: 'POST',
                body: formData
            });
            
            const data = await response.json();
            
            if (data.error) {
                console.error('Error saving answer:', data.error);
                this.showAlert('Error saving answer. Please try again.', 'error');
            }
        } catch (error) {
            console.error('Network error saving answer:', error);
            // Don't show error to user for network issues during quiz
        }
    }
    
    updateAnswerCount() {
        const answeredCount = Object.keys(this.answers).length;
        const unansweredCount = this.totalQuestions - answeredCount;
        
        const answeredElement = document.getElementById('answered-count');
        const unansweredElement = document.getElementById('unanswered-count');
        
        if (answeredElement) answeredElement.textContent = answeredCount;
        if (unansweredElement) unansweredElement.textContent = unansweredCount;
    }
    
    preventAccidentalNavigation() {
        window.addEventListener('beforeunload', (e) => {
            if (!this.isSubmitting) {
                e.preventDefault();
                e.returnValue = 'Your quiz progress will be lost if you leave this page. Are you sure?';
            }
        });
    }
    
    showSubmitConfirmation() {
        this.updateAnswerCount();
        const modal = new bootstrap.Modal(document.getElementById('submitModal'));
        modal.show();
    }
    
    submitQuiz(autoSubmit = false) {
        if (this.isSubmitting) return;
        
        this.isSubmitting = true;
        
        // Clear intervals
        if (this.timerInterval) clearInterval(this.timerInterval);
        if (this.autoSaveInterval) clearInterval(this.autoSaveInterval);
        
        // Show loading
        if (window.TechBoard) {
            window.TechBoard.showLoading('Submitting quiz...');
        }
        
        // Save final progress
        this.saveProgress();
        
        // Submit to server
        if (autoSubmit) {
            this.showAlert('Time is up! Submitting your quiz...', 'info');
        }
        
        // Redirect to submit endpoint
        window.location.href = `/student/submit_quiz/${this.sessionId}`;
    }
    
    showAlert(message, type = 'info') {
        if (window.TechBoard) {
            window.TechBoard.showToast(message, type);
        } else {
            alert(message);
        }
    }
    
    // Cleanup when leaving quiz
    cleanup() {
        if (this.timerInterval) clearInterval(this.timerInterval);
        if (this.autoSaveInterval) clearInterval(this.autoSaveInterval);
    }
}

// Quiz Review functionality
class QuizReview {
    constructor() {
        this.init();
    }
    
    init() {
        if (window.location.pathname.includes('/results/')) {
            this.initializeReview();
        }
    }
    
    initializeReview() {
        this.initializeFilters();
        this.initializeQuestionModals();
        this.initializeCharts();
        this.animateResults();
    }
    
    initializeFilters() {
        const filterInputs = document.querySelectorAll('input[name="filter"]');
        filterInputs.forEach(input => {
            input.addEventListener('change', () => {
                this.applyFilter(input.id);
            });
        });
    }
    
    applyFilter(filterType) {
        const rows = document.querySelectorAll('.question-row');
        
        rows.forEach(row => {
            switch(filterType) {
                case 'all':
                    row.style.display = '';
                    break;
                case 'correct':
                    row.style.display = row.classList.contains('correct-row') ? '' : 'none';
                    break;
                case 'incorrect':
                    row.style.display = row.classList.contains('incorrect-row') ? '' : 'none';
                    break;
            }
        });
    }
    
    initializeQuestionModals() {
        // This would be implemented based on the specific modal requirements
        console.log('Question modals initialized');
    }
    
    initializeCharts() {
        // Performance charts would be initialized here
        console.log('Review charts initialized');
    }
    
    animateResults() {
        // Animate score cards
        const scoreCards = document.querySelectorAll('.score-card');
        scoreCards.forEach((card, index) => {
            card.style.opacity = '0';
            card.style.transform = 'translateY(30px)';
            
            setTimeout(() => {
                card.style.transition = 'all 0.6s ease-out';
                card.style.opacity = '1';
                card.style.transform = 'translateY(0)';
            }, index * 200);
        });
        
        // Animate numbers
        setTimeout(() => {
            if (window.TechBoard) {
                window.TechBoard.animateCounters();
            }
        }, 1000);
    }
}

// Initialize based on current page
document.addEventListener('DOMContentLoaded', function() {
    // Initialize quiz manager
    window.quizManager = new QuizManager();
    
    // Initialize quiz review
    window.quizReview = new QuizReview();
    
    // Global quiz functions
    window.startTest = function() {
        const modal = new bootstrap.Modal(document.getElementById('startTestModal'));
        modal.show();
    };
    
    window.confirmSubmit = function() {
        if (window.quizManager) {
            window.quizManager.submitQuiz();
        }
    };
    
    window.showQuestionDetail = function(questionNumber) {
        // This would show detailed question information
        console.log('Showing details for question:', questionNumber);
    };
});

// Cleanup on page unload
window.addEventListener('beforeunload', function() {
    if (window.quizManager) {
        window.quizManager.cleanup();
    }
});

console.log('Quiz.js loaded successfully');
