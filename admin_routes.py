from flask import Blueprint, render_template, request, flash, redirect, url_for, jsonify
from flask_login import login_required, current_user
from models import User, Question, QuizSession, QuizAnswer, SystemStats, db
from datetime import datetime
from sqlalchemy import func

admin_bp = Blueprint('admin', __name__)

def admin_required(f):
    def decorated_function(*args, **kwargs):
        if not current_user.is_authenticated or not current_user.is_admin:
            flash('Access denied. Admin privileges required.', 'error')
            return redirect(url_for('auth.login'))
        return f(*args, **kwargs)
    decorated_function.__name__ = f.__name__
    return decorated_function

@admin_bp.route('/dashboard')
@login_required
@admin_required
def dashboard():
    # Calculate statistics
    total_students = User.query.filter_by(is_admin=False).count()
    total_tests = QuizSession.query.filter_by(is_completed=True).count()
    
    # Average score calculation
    avg_score_result = db.session.query(func.avg(QuizSession.score)).filter_by(is_completed=True).scalar()
    avg_score = round(avg_score_result or 0, 2)
    
    # Recent activity
    recent_sessions = QuizSession.query.filter_by(is_completed=True)\
        .order_by(QuizSession.completed_at.desc()).limit(10).all()
    
    # Grade-wise statistics
    grade_stats = db.session.query(
        User.grade,
        func.count(User.id).label('student_count'),
        func.avg(QuizSession.score).label('avg_score')
    ).join(QuizSession, User.id == QuizSession.student_id, isouter=True)\
     .filter(User.is_admin == False)\
     .group_by(User.grade).all()
    
    return render_template('admin/dashboard.html',
                         total_students=total_students,
                         total_tests=total_tests,
                         avg_score=avg_score,
                         recent_sessions=recent_sessions,
                         grade_stats=grade_stats)

@admin_bp.route('/students')
@login_required
@admin_required
def students():
    page = request.args.get('page', 1, type=int)
    grade_filter = request.args.get('grade', type=int)
    section_filter = request.args.get('section')
    search = request.args.get('search', '')
    
    query = User.query.filter_by(is_admin=False)
    
    if grade_filter:
        query = query.filter_by(grade=grade_filter)
    
    if section_filter:
        query = query.filter_by(section=section_filter)
    
    if search:
        query = query.filter(User.name.contains(search))
    
    students = query.order_by(User.grade, User.section, User.roll_no).paginate(
        page=page, per_page=20, error_out=False)
    
    return render_template('admin/students.html', students=students,
                         grade_filter=grade_filter, section_filter=section_filter,
                         search=search)

@admin_bp.route('/grant_attempt/<int:student_id>')
@login_required
@admin_required
def grant_attempt(student_id):
    student = User.query.get_or_404(student_id)
    student.test_attempts += 1
    db.session.commit()
    flash(f'Granted additional test attempt to {student.name}', 'success')
    return redirect(url_for('admin.students'))

@admin_bp.route('/reset_student/<int:student_id>')
@login_required
@admin_required
def reset_student(student_id):
    student = User.query.get_or_404(student_id)
    
    # Delete all quiz sessions for this student
    QuizSession.query.filter_by(student_id=student_id).delete()
    
    # Reset student status
    student.test_completed = False
    student.test_attempts = 1
    
    db.session.commit()
    flash(f'Reset all test data for {student.name}', 'success')
    return redirect(url_for('admin.students'))

@admin_bp.route('/leaderboard')
@login_required
@admin_required
def leaderboard():
    if request.method == 'POST':
        # Handle adding/removing students from leaderboard
        student_id = request.form.get('student_id')
        action = request.form.get('action')
        
        student = User.query.get_or_404(student_id)
        
        if action == 'add':
            student.is_featured = True
            flash(f'Added {student.name} to leaderboard', 'success')
        elif action == 'remove':
            student.is_featured = False
            flash(f'Removed {student.name} from leaderboard', 'success')
        
        db.session.commit()
    
    # Get featured students for leaderboard
    featured_students = User.query.filter_by(is_featured=True, is_admin=False)\
        .join(QuizSession, User.id == QuizSession.student_id)\
        .filter(QuizSession.is_completed == True)\
        .order_by(QuizSession.score.desc()).all()
    
    # Get all students with completed tests (for adding to leaderboard)
    all_students = User.query.filter_by(is_admin=False)\
        .join(QuizSession, User.id == QuizSession.student_id)\
        .filter(QuizSession.is_completed == True)\
        .order_by(QuizSession.score.desc()).all()
    
    return render_template('admin/leaderboard.html',
                         featured_students=featured_students,
                         all_students=all_students)

@admin_bp.route('/analytics')
@login_required
@admin_required
def analytics():
    # Performance by grade
    grade_performance = db.session.query(
        User.grade,
        func.count(QuizSession.id).label('total_tests'),
        func.avg(QuizSession.score).label('avg_score'),
        func.max(QuizSession.score).label('max_score'),
        func.min(QuizSession.score).label('min_score')
    ).join(QuizSession, User.id == QuizSession.student_id)\
     .filter(QuizSession.is_completed == True)\
     .group_by(User.grade).all()
    
    # Question difficulty analysis
    difficulty_stats = db.session.query(
        Question.difficulty,
        func.count(QuizAnswer.id).label('total_attempts'),
        func.sum(func.cast(QuizAnswer.is_correct, db.Integer)).label('correct_answers')
    ).join(QuizAnswer, Question.id == QuizAnswer.question_id)\
     .group_by(Question.difficulty).all()
    
    # Time analysis
    time_stats = db.session.query(
        func.avg(QuizSession.time_taken).label('avg_time'),
        func.min(QuizSession.time_taken).label('min_time'),
        func.max(QuizSession.time_taken).label('max_time')
    ).filter(QuizSession.is_completed == True).first()
    
    return render_template('admin/analytics.html',
                         grade_performance=grade_performance,
                         difficulty_stats=difficulty_stats,
                         time_stats=time_stats)

@admin_bp.route('/toggle_featured/<int:student_id>')
@login_required
@admin_required
def toggle_featured(student_id):
    student = User.query.get_or_404(student_id)
    student.is_featured = not student.is_featured
    db.session.commit()
    
    status = 'added to' if student.is_featured else 'removed from'
    flash(f'{student.name} {status} leaderboard display', 'success')
    return redirect(request.referrer or url_for('admin.leaderboard'))
