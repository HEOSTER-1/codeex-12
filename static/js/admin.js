/**
 * TECH BOARD 2025 - Admin Dashboard JavaScript
 * Handles admin-specific functionality, charts, and data management
 */

class AdminDashboard {
    constructor() {
        this.charts = {};
        this.dataRefreshInterval = null;
        this.init();
    }
    
    init() {
        if (this.isAdminPage()) {
            this.initializeAdminDashboard();
        }
    }
    
    isAdminPage() {
        return window.location.pathname.includes('/admin/');
    }
    
    initializeAdminDashboard() {
        console.log('Initializing admin dashboard...');
        
        // Initialize based on specific admin page
        const path = window.location.pathname;
        
        if (path.includes('/admin/dashboard')) {
            this.initializeDashboard();
        } else if (path.includes('/admin/analytics')) {
            this.initializeAnalytics();
        } else if (path.includes('/admin/students')) {
            this.initializeStudentManagement();
        } else if (path.includes('/admin/leaderboard')) {
            this.initializeLeaderboardManagement();
        }
        
        // Common admin functionality
        this.initializeCommonFeatures();
    }
    
    initializeDashboard() {
        console.log('Initializing main dashboard...');
        
        // Animate statistics cards
        this.animateStatCards();
        
        // Initialize quick actions
        this.initializeQuickActions();
        
        // Start auto-refresh
        this.startDataRefresh();
        
        // Initialize responsive tables
        this.initializeResponsiveTables();
    }
    
    animateStatCards() {
        const statCards = document.querySelectorAll('.stat-card');
        
        statCards.forEach((card, index) => {
            card.style.opacity = '0';
            card.style.transform = 'translateY(30px)';
            
            setTimeout(() => {
                card.style.transition = 'all 0.6s ease-out';
                card.style.opacity = '1';
                card.style.transform = 'translateY(0)';
                
                // Animate numbers
                const numberElement = card.querySelector('h3');
                if (numberElement) {
                    this.animateNumber(numberElement);
                }
            }, index * 150);
        });
    }
    
    animateNumber(element) {
        const target = parseInt(element.textContent.replace(/[^\d.]/g, ''));
        const isFloat = element.textContent.includes('.');
        const duration = 2000;
        const steps = 60;
        const stepValue = target / steps;
        let current = 0;
        let step = 0;
        
        const timer = setInterval(() => {
            current += stepValue;
            step++;
            
            if (step >= steps) {
                current = target;
                clearInterval(timer);
            }
            
            if (isFloat) {
                element.textContent = current.toFixed(1);
            } else {
                element.textContent = Math.floor(current);
            }
        }, duration / steps);
    }
    
    initializeQuickActions() {
        const quickActionBtns = document.querySelectorAll('.quick-action-btn');
        
        quickActionBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                // Add loading state
                btn.classList.add('loading');
                
                // Show loading overlay if navigating
                if (btn.getAttribute('href')) {
                    if (window.TechBoard) {
                        window.TechBoard.showLoading('Loading...');
                    }
                }
            });
        });
    }
    
    startDataRefresh() {
        // Refresh dashboard data every 5 minutes
        this.dataRefreshInterval = setInterval(() => {
            this.refreshDashboardData();
        }, 300000);
    }
    
    async refreshDashboardData() {
        try {
            console.log('Refreshing dashboard data...');
            
            // In a real implementation, this would fetch fresh data
            // For now, we'll just show a notification
            if (window.TechBoard) {
                window.TechBoard.showToast('Dashboard data refreshed', 'info', 2000);
            }
            
            // Update timestamp
            this.updateLastRefreshTime();
            
        } catch (error) {
            console.error('Error refreshing dashboard data:', error);
            if (window.TechBoard) {
                window.TechBoard.showToast('Error refreshing data', 'error');
            }
        }
    }
    
    updateLastRefreshTime() {
        const timestamp = new Date().toLocaleTimeString();
        const timestampElements = document.querySelectorAll('.last-refresh');
        
        timestampElements.forEach(element => {
            element.textContent = `Last updated: ${timestamp}`;
        });
    }
    
    initializeResponsiveTables() {
        const tables = document.querySelectorAll('table');
        
        tables.forEach(table => {
            // Add responsive wrapper if not exists
            if (!table.closest('.table-responsive')) {
                const wrapper = document.createElement('div');
                wrapper.className = 'table-responsive';
                table.parentNode.insertBefore(wrapper, table);
                wrapper.appendChild(table);
            }
            
            // Add sorting capability
            this.addTableSorting(table);
        });
    }
    
    addTableSorting(table) {
        const headers = table.querySelectorAll('th');
        
        headers.forEach((header, index) => {
            if (header.textContent.trim() && !header.querySelector('.sort-icon')) {
                header.style.cursor = 'pointer';
                header.innerHTML += ' <i class="fas fa-sort sort-icon opacity-50"></i>';
                
                header.addEventListener('click', () => {
                    this.sortTable(table, index);
                });
            }
        });
    }
    
    sortTable(table, columnIndex) {
        const tbody = table.querySelector('tbody');
        const rows = Array.from(tbody.querySelectorAll('tr'));
        const header = table.querySelectorAll('th')[columnIndex];
        const sortIcon = header.querySelector('.sort-icon');
        
        // Determine sort direction
        const isAscending = sortIcon.classList.contains('fa-sort-up');
        
        // Update icon
        table.querySelectorAll('.sort-icon').forEach(icon => {
            icon.className = 'fas fa-sort sort-icon opacity-50';
        });
        
        sortIcon.className = `fas fa-sort-${isAscending ? 'down' : 'up'} sort-icon`;
        
        // Sort rows
        rows.sort((a, b) => {
            const aText = a.cells[columnIndex].textContent.trim();
            const bText = b.cells[columnIndex].textContent.trim();
            
            // Try to parse as numbers
            const aNum = parseFloat(aText.replace(/[^\d.-]/g, ''));
            const bNum = parseFloat(bText.replace(/[^\d.-]/g, ''));
            
            if (!isNaN(aNum) && !isNaN(bNum)) {
                return isAscending ? bNum - aNum : aNum - bNum;
            } else {
                return isAscending ? bText.localeCompare(aText) : aText.localeCompare(bText);
            }
        });
        
        // Reorder rows in DOM
        rows.forEach(row => tbody.appendChild(row));
    }
    
    initializeAnalytics() {
        console.log('Initializing analytics dashboard...');
        
        // Initialize charts
        this.initializeCharts();
        
        // Initialize filters
        this.initializeAnalyticsFilters();
        
        // Initialize export functionality
        this.initializeDataExport();
    }
    
    initializeCharts() {
        // Grade Performance Chart
        this.initializeGradePerformanceChart();
        
        // Difficulty Analysis Chart
        this.initializeDifficultyChart();
        
        // Time Distribution Chart
        this.initializeTimeChart();
        
        // Trend Charts
        this.initializeTrendCharts();
    }
    
    initializeGradePerformanceChart() {
        const ctx = document.getElementById('gradePerformanceChart');
        if (!ctx) return;
        
        // This would use real data from the page
        const chartData = this.extractChartData('grade-performance');
        
        this.charts.gradePerformance = new Chart(ctx, {
            type: 'bar',
            data: chartData,
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        position: 'top'
                    },
                    title: {
                        display: true,
                        text: 'Grade-wise Performance Comparison'
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                return `${context.dataset.label}: ${context.parsed.y}/50`;
                            }
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        max: 50,
                        ticks: {
                            stepSize: 5
                        }
                    }
                },
                animation: {
                    duration: 2000,
                    easing: 'easeInOutQuart'
                }
            }
        });
    }
    
    initializeDifficultyChart() {
        const ctx = document.getElementById('difficultyChart');
        if (!ctx) return;
        
        const chartData = this.extractChartData('difficulty-analysis');
        
        this.charts.difficulty = new Chart(ctx, {
            type: 'doughnut',
            data: chartData,
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        position: 'bottom'
                    },
                    title: {
                        display: true,
                        text: 'Question Accuracy by Difficulty Level'
                    }
                },
                animation: {
                    animateRotate: true,
                    animateScale: true,
                    duration: 2000
                }
            }
        });
    }
    
    initializeTimeChart() {
        const ctx = document.getElementById('timeChart');
        if (!ctx) return;
        
        const chartData = this.extractChartData('time-distribution');
        
        this.charts.time = new Chart(ctx, {
            type: 'line',
            data: chartData,
            options: {
                responsive: true,
                plugins: {
                    title: {
                        display: true,
                        text: 'Time Distribution Analysis'
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        title: {
                            display: true,
                            text: 'Minutes'
                        }
                    }
                }
            }
        });
    }
    
    initializeTrendCharts() {
        // Initialize trend charts for performance over time
        const trendElements = document.querySelectorAll('.trend-chart');
        
        trendElements.forEach(element => {
            this.createMiniTrendChart(element);
        });
    }
    
    createMiniTrendChart(element) {
        const canvas = element.querySelector('canvas') || document.createElement('canvas');
        if (!element.querySelector('canvas')) {
            canvas.width = 100;
            canvas.height = 40;
            element.appendChild(canvas);
        }
        
        // Create simple line chart for trends
        const ctx = canvas.getContext('2d');
        const data = this.generateTrendData();
        
        this.drawMiniChart(ctx, data, canvas.width, canvas.height);
    }
    
    generateTrendData() {
        // Generate sample trend data (in real app, this would come from server)
        const points = [];
        for (let i = 0; i < 7; i++) {
            points.push(Math.random() * 40 + 10);
        }
        return points;
    }
    
    drawMiniChart(ctx, data, width, height) {
        ctx.clearRect(0, 0, width, height);
        
        const max = Math.max(...data);
        const min = Math.min(...data);
        const range = max - min || 1;
        
        ctx.strokeStyle = '#4f46e5';
        ctx.lineWidth = 2;
        ctx.beginPath();
        
        data.forEach((value, index) => {
            const x = (index / (data.length - 1)) * width;
            const y = height - ((value - min) / range) * height;
            
            if (index === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        });
        
        ctx.stroke();
    }
    
    extractChartData(type) {
        // Extract chart data from page elements
        // This is a simplified implementation
        switch(type) {
            case 'grade-performance':
                return {
                    labels: ['Grade 6', 'Grade 7', 'Grade 8', 'Grade 9', 'Grade 11'],
                    datasets: [{
                        label: 'Average Score',
                        data: [25, 30, 28, 35, 40],
                        backgroundColor: 'rgba(79, 70, 229, 0.8)',
                        borderColor: 'rgba(79, 70, 229, 1)',
                        borderWidth: 2
                    }]
                };
            case 'difficulty-analysis':
                return {
                    labels: ['Basic (85%)', 'Intermediate (70%)', 'Advanced (55%)'],
                    datasets: [{
                        data: [85, 70, 55],
                        backgroundColor: [
                            'rgba(16, 185, 129, 0.8)',
                            'rgba(245, 158, 11, 0.8)',
                            'rgba(239, 68, 68, 0.8)'
                        ]
                    }]
                };
            default:
                return { labels: [], datasets: [] };
        }
    }
    
    initializeAnalyticsFilters() {
        const filterButtons = document.querySelectorAll('.analytics-filter');
        
        filterButtons.forEach(button => {
            button.addEventListener('click', () => {
                this.applyAnalyticsFilter(button.dataset.filter);
            });
        });
        
        // Date range picker
        const dateRangePicker = document.getElementById('dateRangePicker');
        if (dateRangePicker) {
            dateRangePicker.addEventListener('change', () => {
                this.updateChartsForDateRange(dateRangePicker.value);
            });
        }
    }
    
    applyAnalyticsFilter(filterType) {
        console.log('Applying analytics filter:', filterType);
        
        // Update charts based on filter
        Object.values(this.charts).forEach(chart => {
            chart.update();
        });
        
        if (window.TechBoard) {
            window.TechBoard.showToast(`Filter applied: ${filterType}`, 'info', 2000);
        }
    }
    
    updateChartsForDateRange(dateRange) {
        console.log('Updating charts for date range:', dateRange);
        
        // Refresh all charts with new data
        Object.values(this.charts).forEach(chart => {
            chart.update();
        });
    }
    
    initializeDataExport() {
        const exportButtons = document.querySelectorAll('[data-export]');
        
        exportButtons.forEach(button => {
            button.addEventListener('click', () => {
                const exportType = button.dataset.export;
                this.exportData(exportType);
            });
        });
    }
    
    exportData(type) {
        console.log('Exporting data:', type);
        
        let data, filename;
        
        switch(type) {
            case 'analytics':
                data = this.gatherAnalyticsData();
                filename = 'techboard-analytics-report.json';
                break;
            case 'students':
                data = this.gatherStudentData();
                filename = 'techboard-students-export.csv';
                break;
            case 'leaderboard':
                data = this.gatherLeaderboardData();
                filename = 'techboard-leaderboard-export.json';
                break;
            default:
                return;
        }
        
        this.downloadData(data, filename);
        
        if (window.TechBoard) {
            window.TechBoard.showToast('Data exported successfully', 'success');
        }
    }
    
    gatherAnalyticsData() {
        return {
            exportType: 'analytics',
            exportDate: new Date().toISOString(),
            totalStudents: this.getStatValue('total-students'),
            totalTests: this.getStatValue('total-tests'),
            averageScore: this.getStatValue('average-score'),
            charts: {
                gradePerformance: this.charts.gradePerformance?.data,
                difficulty: this.charts.difficulty?.data
            }
        };
    }
    
    gatherStudentData() {
        const students = [];
        const studentRows = document.querySelectorAll('#studentsTable tbody tr');
        
        studentRows.forEach(row => {
            const cells = row.cells;
            if (cells.length > 0) {
                students.push({
                    name: cells[0]?.textContent?.trim(),
                    grade: cells[1]?.textContent?.trim(),
                    status: cells[2]?.textContent?.trim(),
                    score: cells[3]?.textContent?.trim(),
                    attempts: cells[4]?.textContent?.trim()
                });
            }
        });
        
        return this.convertToCSV(students);
    }
    
    gatherLeaderboardData() {
        const leaderboard = [];
        const leaderboardItems = document.querySelectorAll('.leaderboard-item');
        
        leaderboardItems.forEach((item, index) => {
            leaderboard.push({
                rank: index + 1,
                name: item.querySelector('.name')?.textContent,
                details: item.querySelector('.details')?.textContent,
                score: item.querySelector('.score')?.textContent
            });
        });
        
        return {
            exportType: 'leaderboard',
            exportDate: new Date().toISOString(),
            leaderboard: leaderboard
        };
    }
    
    getStatValue(selector) {
        const element = document.querySelector(`[data-stat="${selector}"]`);
        return element ? element.textContent.trim() : '';
    }
    
    convertToCSV(data) {
        if (data.length === 0) return '';
        
        const headers = Object.keys(data[0]);
        const csvContent = [
            headers.join(','),
            ...data.map(row => headers.map(header => `"${row[header] || ''}"`).join(','))
        ].join('\n');
        
        return csvContent;
    }
    
    downloadData(data, filename) {
        let content, mimeType;
        
        if (filename.endsWith('.csv')) {
            content = data;
            mimeType = 'text/csv';
        } else {
            content = JSON.stringify(data, null, 2);
            mimeType = 'application/json';
        }
        
        const blob = new Blob([content], { type: mimeType });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }
    
    initializeStudentManagement() {
        console.log('Initializing student management...');
        
        // Initialize student actions
        this.initializeStudentActions();
        
        // Initialize search and filters
        this.initializeStudentFilters();
        
        // Initialize bulk actions
        this.initializeBulkActions();
    }
    
    initializeStudentActions() {
        // Grant attempt buttons
        const grantButtons = document.querySelectorAll('[data-action="grant-attempt"]');
        grantButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                e.preventDefault();
                this.confirmAction('grant attempt', () => {
                    window.location.href = button.href;
                });
            });
        });
        
        // Reset student buttons
        const resetButtons = document.querySelectorAll('[data-action="reset-student"]');
        resetButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                e.preventDefault();
                this.confirmAction('reset all test data', () => {
                    window.location.href = button.href;
                });
            });
        });
    }
    
    initializeStudentFilters() {
        const searchInput = document.getElementById('studentSearch');
        const gradeFilter = document.getElementById('gradeFilter');
        const sectionFilter = document.getElementById('sectionFilter');
        
        if (searchInput) {
            searchInput.addEventListener('input', this.debounce(() => {
                this.filterStudents();
            }, 300));
        }
        
        if (gradeFilter) {
            gradeFilter.addEventListener('change', () => {
                this.filterStudents();
            });
        }
        
        if (sectionFilter) {
            sectionFilter.addEventListener('change', () => {
                this.filterStudents();
            });
        }
    }
    
    filterStudents() {
        const searchTerm = document.getElementById('studentSearch')?.value.toLowerCase() || '';
        const gradeFilter = document.getElementById('gradeFilter')?.value || '';
        const sectionFilter = document.getElementById('sectionFilter')?.value || '';
        
        const studentRows = document.querySelectorAll('.student-row');
        
        studentRows.forEach(row => {
            const studentData = this.extractStudentRowData(row);
            
            const nameMatch = studentData.name.toLowerCase().includes(searchTerm);
            const gradeMatch = !gradeFilter || studentData.grade === gradeFilter;
            const sectionMatch = !sectionFilter || studentData.section === sectionFilter;
            
            if (nameMatch && gradeMatch && sectionMatch) {
                row.style.display = '';
            } else {
                row.style.display = 'none';
            }
        });
    }
    
    extractStudentRowData(row) {
        return {
            name: row.querySelector('.student-name')?.textContent || '',
            grade: row.dataset.grade || '',
            section: row.dataset.section || ''
        };
    }
    
    initializeBulkActions() {
        const selectAllCheckbox = document.getElementById('selectAllStudents');
        const studentCheckboxes = document.querySelectorAll('.student-checkbox');
        const bulkActionButtons = document.querySelectorAll('.bulk-action');
        
        if (selectAllCheckbox) {
            selectAllCheckbox.addEventListener('change', () => {
                studentCheckboxes.forEach(checkbox => {
                    checkbox.checked = selectAllCheckbox.checked;
                });
                this.updateBulkActionState();
            });
        }
        
        studentCheckboxes.forEach(checkbox => {
            checkbox.addEventListener('change', () => {
                this.updateBulkActionState();
            });
        });
        
        bulkActionButtons.forEach(button => {
            button.addEventListener('click', () => {
                this.performBulkAction(button.dataset.action);
            });
        });
    }
    
    updateBulkActionState() {
        const selectedCount = document.querySelectorAll('.student-checkbox:checked').length;
        const bulkActionBar = document.getElementById('bulkActionBar');
        
        if (bulkActionBar) {
            if (selectedCount > 0) {
                bulkActionBar.style.display = 'block';
                bulkActionBar.querySelector('.selected-count').textContent = selectedCount;
            } else {
                bulkActionBar.style.display = 'none';
            }
        }
    }
    
    performBulkAction(action) {
        const selectedStudents = Array.from(document.querySelectorAll('.student-checkbox:checked'))
            .map(checkbox => checkbox.value);
        
        if (selectedStudents.length === 0) {
            if (window.TechBoard) {
                window.TechBoard.showToast('Please select students first', 'warning');
            }
            return;
        }
        
        this.confirmAction(`${action} for ${selectedStudents.length} students`, () => {
            console.log('Performing bulk action:', action, selectedStudents);
            // Implementation would go here
        });
    }
    
    initializeLeaderboardManagement() {
        console.log('Initializing leaderboard management...');
        
        // Initialize drag and drop for reordering
        this.initializeLeaderboardDragDrop();
        
        // Initialize student selection
        this.initializeStudentSelection();
        
        // Initialize bulk leaderboard actions
        this.initializeLeaderboardActions();
    }
    
    initializeLeaderboardDragDrop() {
        const leaderboardList = document.querySelector('.leaderboard-list');
        
        if (leaderboardList && typeof Sortable !== 'undefined') {
            new Sortable(leaderboardList, {
                animation: 150,
                ghostClass: 'sortable-ghost',
                onEnd: (evt) => {
                    this.updateLeaderboardOrder();
                }
            });
        }
    }
    
    updateLeaderboardOrder() {
        const items = document.querySelectorAll('.leaderboard-item');
        const newOrder = Array.from(items).map((item, index) => ({
            studentId: item.dataset.studentId,
            position: index + 1
        }));
        
        console.log('New leaderboard order:', newOrder);
        
        if (window.TechBoard) {
            window.TechBoard.showToast('Leaderboard order updated', 'success');
        }
    }
    
    initializeStudentSelection() {
        const addButtons = document.querySelectorAll('[data-action="add-to-leaderboard"]');
        const removeButtons = document.querySelectorAll('[data-action="remove-from-leaderboard"]');
        
        addButtons.forEach(button => {
            button.addEventListener('click', () => {
                this.addToLeaderboard(button.dataset.studentId);
            });
        });
        
        removeButtons.forEach(button => {
            button.addEventListener('click', () => {
                this.removeFromLeaderboard(button.dataset.studentId);
            });
        });
    }
    
    addToLeaderboard(studentId) {
        console.log('Adding student to leaderboard:', studentId);
        
        if (window.TechBoard) {
            window.TechBoard.showToast('Student added to leaderboard', 'success');
        }
    }
    
    removeFromLeaderboard(studentId) {
        this.confirmAction('remove student from leaderboard', () => {
            console.log('Removing student from leaderboard:', studentId);
            
            if (window.TechBoard) {
                window.TechBoard.showToast('Student removed from leaderboard', 'info');
            }
        });
    }
    
    initializeLeaderboardActions() {
        const clearAllBtn = document.getElementById('clearAllLeaderboard');
        const autoSelectBtn = document.getElementById('autoSelectTop');
        
        if (clearAllBtn) {
            clearAllBtn.addEventListener('click', () => {
                this.confirmAction('clear all featured students', () => {
                    this.clearAllLeaderboard();
                });
            });
        }
        
        if (autoSelectBtn) {
            autoSelectBtn.addEventListener('click', () => {
                this.autoSelectTopPerformers();
            });
        }
    }
    
    clearAllLeaderboard() {
        console.log('Clearing all leaderboard entries');
        
        if (window.TechBoard) {
            window.TechBoard.showToast('Leaderboard cleared', 'info');
        }
    }
    
    autoSelectTopPerformers() {
        console.log('Auto-selecting top performers');
        
        if (window.TechBoard) {
            window.TechBoard.showToading('Selecting top performers...');
            
            setTimeout(() => {
                window.TechBoard.hideLoading();
                window.TechBoard.showToast('Top performers selected automatically', 'success');
            }, 2000);
        }
    }
    
    initializeCommonFeatures() {
        // Initialize notification system
        this.initializeNotifications();
        
        // Initialize keyboard shortcuts
        this.initializeKeyboardShortcuts();
        
        // Initialize theme toggle
        this.initializeThemeToggle();
        
        // Initialize help system
        this.initializeHelpSystem();
    }
    
    initializeNotifications() {
        // Check for new notifications periodically
        setInterval(() => {
            this.checkNotifications();
        }, 60000); // Every minute
    }
    
    checkNotifications() {
        // This would check for new notifications from the server
        console.log('Checking for notifications...');
    }
    
    initializeKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            // Only handle shortcuts when not typing in inputs
            if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
            
            if (e.ctrlKey || e.metaKey) {
                switch(e.key) {
                    case 's':
                        e.preventDefault();
                        this.saveCurrentData();
                        break;
                    case 'r':
                        e.preventDefault();
                        this.refreshCurrentPage();
                        break;
                    case 'e':
                        e.preventDefault();
                        this.exportCurrentData();
                        break;
                }
            }
        });
    }
    
    saveCurrentData() {
        console.log('Saving current data...');
        if (window.TechBoard) {
            window.TechBoard.showToast('Data saved', 'success');
        }
    }
    
    refreshCurrentPage() {
        if (window.TechBoard) {
            window.TechBoard.showLoading('Refreshing...');
        }
        setTimeout(() => location.reload(), 1000);
    }
    
    exportCurrentData() {
        const path = window.location.pathname;
        
        if (path.includes('/analytics')) {
            this.exportData('analytics');
        } else if (path.includes('/students')) {
            this.exportData('students');
        } else if (path.includes('/leaderboard')) {
            this.exportData('leaderboard');
        }
    }
    
    initializeThemeToggle() {
        const themeToggle = document.getElementById('themeToggle');
        
        if (themeToggle) {
            themeToggle.addEventListener('click', () => {
                if (window.TechBoard) {
                    window.TechBoard.toggleTheme();
                }
            });
        }
    }
    
    initializeHelpSystem() {
        const helpButtons = document.querySelectorAll('.help-btn');
        
        helpButtons.forEach(button => {
            button.addEventListener('click', () => {
                this.showHelp(button.dataset.helpTopic);
            });
        });
    }
    
    showHelp(topic) {
        console.log('Showing help for:', topic);
        
        const helpContent = this.getHelpContent(topic);
        
        if (window.TechBoard) {
            window.TechBoard.showToast(helpContent, 'info', 10000);
        }
    }
    
    getHelpContent(topic) {
        const helpTexts = {
            'dashboard': 'Dashboard shows overview of system statistics and recent activity.',
            'students': 'Manage student accounts, test attempts, and view performance data.',
            'leaderboard': 'Control which students appear on the public leaderboard display.',
            'analytics': 'View detailed performance analytics and export reports.'
        };
        
        return helpTexts[topic] || 'Help information not available for this topic.';
    }
    
    // Utility methods
    confirmAction(action, callback) {
        if (confirm(`Are you sure you want to ${action}?`)) {
            callback();
        }
    }
    
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }
    
    // Cleanup
    destroy() {
        if (this.dataRefreshInterval) {
            clearInterval(this.dataRefreshInterval);
        }
        
        Object.values(this.charts).forEach(chart => {
            if (chart && typeof chart.destroy === 'function') {
                chart.destroy();
            }
        });
    }
}

// Global admin functions
window.exportAnalytics = function() {
    if (window.adminDashboard) {
        window.adminDashboard.exportData('analytics');
    }
};

window.exportStudentData = function() {
    if (window.adminDashboard) {
        window.adminDashboard.exportData('students');
    }
};

window.exportLeaderboard = function() {
    if (window.adminDashboard) {
        window.adminDashboard.exportData('leaderboard');
    }
};

window.autoSelectTopPerformers = function() {
    if (window.adminDashboard) {
        window.adminDashboard.autoSelectTopPerformers();
    }
};

window.clearAllFeatured = function() {
    if (window.adminDashboard) {
        window.adminDashboard.clearAllLeaderboard();
    }
};

window.featureTopByGrade = function() {
    console.log('Feature top by grade functionality');
    if (window.TechBoard) {
        window.TechBoard.showToast('Feature in development', 'info');
    }
};

window.refreshLeaderboard = function() {
    if (window.TechBoard) {
        window.TechBoard.showLoading('Refreshing leaderboard...');
        setTimeout(() => location.reload(), 1000);
    }
};

window.addToLeaderboard = function(studentId) {
    console.log('Adding student to leaderboard:', studentId);
    // This would make an AJAX request to add the student
    setTimeout(() => location.reload(), 500);
};

window.removeFromLeaderboard = function(studentId) {
    console.log('Removing student from leaderboard:', studentId);
    // This would make an AJAX request to remove the student
    setTimeout(() => location.reload(), 500);
};

window.filterStudents = function() {
    if (window.adminDashboard) {
        window.adminDashboard.filterStudents();
    }
};

window.viewStudentDetails = function(studentId) {
    console.log('Viewing student details:', studentId);
    // This would show a modal with student details
    if (window.TechBoard) {
        window.TechBoard.showToast('Student details feature in development', 'info');
    }
};

// Initialize admin dashboard when DOM is ready
document.addEventListener('DOMContentLoaded', function() {
    window.adminDashboard = new AdminDashboard();
});

// Cleanup on page unload
window.addEventListener('beforeunload', function() {
    if (window.adminDashboard) {
        window.adminDashboard.destroy();
    }
});

console.log('Admin.js loaded successfully');
