# TECH BOARD 2025

## Overview

TECH BOARD 2025 is a comprehensive online testing platform designed for computer science education. The system provides grade-specific assessments for students in grades 6, 7, 8, 9, and 11, with curriculum-aligned multiple-choice questions. The platform features role-based access control, with separate interfaces for students and administrators. Students can take timed quizzes with 50 questions in 50 minutes, while administrators can manage student accounts, track performance analytics, and configure the leaderboard system.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Application Framework
The system is built using Flask, a lightweight Python web framework, with a modular blueprint-based architecture. The application is structured into separate modules for authentication (`auth.py`), admin functionality (`admin_routes.py`), and student functionality (`student_routes.py`). This separation of concerns provides clear boundaries between different user roles and functionalities.

### Database Design
The system uses SQLAlchemy ORM with support for multiple database backends (SQLite for development, PostgreSQL for production). The database schema includes:
- **User model**: Handles both students and administrators with role-based flags, unique constraints on roll numbers per grade/section
- **Question model**: Stores quiz questions with grade-level categorization and difficulty levels
- **QuizSession model**: Tracks quiz attempts with completion status and scoring
- **QuizAnswer model**: Records individual question responses for detailed analytics

The database implements proper foreign key relationships with cascade delete operations for data integrity.

### Authentication & Authorization
The system implements Flask-Login for session management with role-based access control. Students authenticate using roll number, grade, section, and password, while administrators use separate admin credentials. The authentication system includes:
- Password hashing using Werkzeug's security utilities
- Decorator-based route protection for admin and student areas
- Session persistence with automatic user loading

### Frontend Architecture
The frontend uses a traditional server-side rendered approach with Jinja2 templates and Bootstrap 5 for responsive design. The template structure follows inheritance patterns with a base template and specialized layouts for admin and student interfaces. JavaScript modules handle client-side functionality:
- **Quiz interface**: Real-time timer, auto-save, keyboard navigation
- **Admin dashboard**: Data visualization with Chart.js integration
- **Form validation**: Client-side validation with server-side verification

### Quiz Management System
The quiz system implements a structured approach to test delivery:
- **Question selection**: Grade-specific question pools with difficulty-based distribution
- **Session management**: Individual quiz sessions with time tracking and auto-submission
- **Answer recording**: Real-time answer saving with recovery capabilities
- **Scoring system**: Immediate scoring with detailed performance analytics

### Performance Analytics
The system provides comprehensive analytics through aggregated database queries:
- **Student performance**: Individual progress tracking and score history
- **Grade-level statistics**: Comparative analysis across different grades
- **System metrics**: Overall platform usage and success rates
- **Leaderboard management**: Featured student selection with performance-based ranking

## External Dependencies

### Core Framework Dependencies
- **Flask**: Web application framework with SQLAlchemy integration
- **Flask-Login**: User session management and authentication
- **Werkzeug**: WSGI utilities and security functions for password hashing

### Frontend Libraries
- **Bootstrap 5**: Responsive CSS framework for UI components
- **Font Awesome**: Icon library for consistent visual elements
- **Chart.js**: Data visualization library for admin analytics dashboards

### Database Support
- **SQLAlchemy**: Object-relational mapping with support for multiple database backends
- **SQLite**: Default development database (file-based)
- **PostgreSQL**: Production database option (configured via environment variables)

### Development Tools
- **Jinja2**: Template engine for server-side HTML rendering
- **Python 3.x**: Runtime environment with modern language features

The system is designed to be easily deployable on cloud platforms with environment-based configuration for database connections and security keys. The modular architecture allows for easy extension and maintenance of individual components without affecting the overall system stability.