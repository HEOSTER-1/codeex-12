from flask import Blueprint, render_template, request, flash, redirect, url_for, jsonify, session
from flask_login import login_required, current_user
from models import User, Question, QuizSession, QuizAnswer, db
from datetime import datetime, timedelta
import random

student_bp = Blueprint('student', __name__)

def student_required(f):
    def decorated_function(*args, **kwargs):
        if not current_user.is_authenticated or current_user.is_admin:
            flash('Access denied. Student access required.', 'error')
            return redirect(url_for('auth.login'))
        return f(*args, **kwargs)
    decorated_function.__name__ = f.__name__
    return decorated_function

@student_bp.route('/dashboard')
@login_required
@student_required
def dashboard():
    # Get student's quiz history
    quiz_sessions = QuizSession.query.filter_by(student_id=current_user.id)\
        .order_by(QuizSession.started_at.desc()).all()
    
    # Check if student can take a quiz
    can_take_quiz = current_user.can_take_quiz()
    
    # Get current incomplete session
    current_session = QuizSession.query.filter_by(
        student_id=current_user.id,
        is_completed=False
    ).first()
    
    # Get leaderboard (featured students only)
    leaderboard = User.query.filter_by(is_featured=True, is_admin=False)\
        .join(QuizSession, User.id == QuizSession.student_id)\
        .filter(QuizSession.is_completed == True)\
        .order_by(QuizSession.score.desc()).limit(10).all()
    
    return render_template('student/dashboard.html',
                         quiz_sessions=quiz_sessions,
                         can_take_quiz=can_take_quiz,
                         current_session=current_session,
                         leaderboard=leaderboard)

@student_bp.route('/start_quiz')
@login_required
@student_required
def start_quiz():
    # Check if student can take quiz
    if not current_user.can_take_quiz():
        flash('You have already completed your allowed test attempts.', 'error')
        return redirect(url_for('student.dashboard'))
    
    # Check for incomplete session
    existing_session = QuizSession.query.filter_by(
        student_id=current_user.id,
        is_completed=False
    ).first()
    
    if existing_session:
        return redirect(url_for('student.take_quiz', session_id=existing_session.id))
    
    # Create new quiz session
    questions = generate_quiz_questions(current_user.grade)
    
    if len(questions) < 50:
        flash(f'Not enough questions available for Grade {current_user.grade}. Please contact administrator.', 'error')
        return redirect(url_for('student.dashboard'))
    
    # Create quiz session
    quiz_session = QuizSession(
        student_id=current_user.id,
        total_questions=50
    )
    db.session.add(quiz_session)
    db.session.flush()  # Get the ID
    
    # Add quiz answers (initially empty)
    for question in questions:
        quiz_answer = QuizAnswer(
            quiz_session_id=quiz_session.id,
            question_id=question.id
        )
        db.session.add(quiz_answer)
    
    db.session.commit()
    
    return redirect(url_for('student.take_quiz', session_id=quiz_session.id))

@student_bp.route('/quiz/<int:session_id>')
@login_required
@student_required
def take_quiz(session_id):
    # Get quiz session
    quiz_session = QuizSession.query.filter_by(
        id=session_id,
        student_id=current_user.id,
        is_completed=False
    ).first_or_404()
    
    # Get quiz questions and answers
    quiz_answers = QuizAnswer.query.filter_by(quiz_session_id=session_id)\
        .join(Question).order_by(QuizAnswer.id).all()
    
    # Calculate time remaining
    elapsed_time = (datetime.utcnow() - quiz_session.started_at).total_seconds()
    time_limit = 50 * 60  # 50 minutes in seconds
    time_remaining = max(0, time_limit - elapsed_time)
    
    if time_remaining <= 0:
        # Time's up - auto-submit
        return redirect(url_for('student.submit_quiz', session_id=session_id))
    
    return render_template('student/quiz.html',
                         quiz_session=quiz_session,
                         quiz_answers=quiz_answers,
                         time_remaining=int(time_remaining))

@student_bp.route('/save_answer', methods=['POST'])
@login_required
@student_required
def save_answer():
    session_id = request.form.get('session_id')
    question_id = request.form.get('question_id')
    selected_answer = request.form.get('selected_answer')
    
    # Verify session belongs to current user
    quiz_session = QuizSession.query.filter_by(
        id=session_id,
        student_id=current_user.id,
        is_completed=False
    ).first()
    
    if not quiz_session:
        return jsonify({'error': 'Invalid session'}), 400
    
    # Update answer
    quiz_answer = QuizAnswer.query.filter_by(
        quiz_session_id=session_id,
        question_id=question_id
    ).first()
    
    if quiz_answer:
        quiz_answer.selected_answer = selected_answer
        
        # Check if correct
        question = Question.query.get(question_id)
        quiz_answer.is_correct = (selected_answer == question.correct_answer)
        
        db.session.commit()
        return jsonify({'success': True})
    
    return jsonify({'error': 'Answer not found'}), 400

@student_bp.route('/submit_quiz/<int:session_id>')
@login_required
@student_required
def submit_quiz(session_id):
    # Get and validate quiz session
    quiz_session = QuizSession.query.filter_by(
        id=session_id,
        student_id=current_user.id,
        is_completed=False
    ).first_or_404()
    
    # Calculate score
    correct_answers = QuizAnswer.query.filter_by(
        quiz_session_id=session_id,
        is_correct=True
    ).count()
    
    # Update session
    quiz_session.is_completed = True
    quiz_session.completed_at = datetime.utcnow()
    quiz_session.score = correct_answers
    quiz_session.time_taken = (quiz_session.completed_at - quiz_session.started_at).total_seconds()
    
    # Update student status
    current_user.test_completed = True
    
    db.session.commit()
    
    flash(f'Quiz submitted successfully! Your score: {correct_answers}/50', 'success')
    return redirect(url_for('student.results', session_id=session_id))

@student_bp.route('/results/<int:session_id>')
@login_required
@student_required
def results(session_id):
    # Get completed quiz session
    quiz_session = QuizSession.query.filter_by(
        id=session_id,
        student_id=current_user.id,
        is_completed=True
    ).first_or_404()
    
    # Get detailed results
    quiz_answers = QuizAnswer.query.filter_by(quiz_session_id=session_id)\
        .join(Question).order_by(QuizAnswer.id).all()
    
    # Calculate statistics
    total_questions = len(quiz_answers)
    correct_answers = sum(1 for ans in quiz_answers if ans.is_correct)
    percentage = round((correct_answers / total_questions) * 100, 2)
    
    return render_template('student/results.html',
                         quiz_session=quiz_session,
                         quiz_answers=quiz_answers,
                         correct_answers=correct_answers,
                         total_questions=total_questions,
                         percentage=percentage)

def generate_quiz_questions(grade):
    """Generate 50 quiz questions with proper difficulty distribution"""
    # Get questions for the grade
    all_questions = Question.query.filter_by(grade=grade).all()
    
    if len(all_questions) < 50:
        return all_questions
    
    # Separate by difficulty
    basic_questions = [q for q in all_questions if q.difficulty == 'basic']
    intermediate_questions = [q for q in all_questions if q.difficulty == 'intermediate']
    advanced_questions = [q for q in all_questions if q.difficulty == 'advanced']
    
    # Calculate required counts
    basic_count = min(25, len(basic_questions))  # 50% of 50
    intermediate_count = min(18, len(intermediate_questions))  # 35% of 50
    advanced_count = min(7, len(advanced_questions))  # 15% of 50
    
    # Fill remaining slots with available questions
    total_selected = basic_count + intermediate_count + advanced_count
    if total_selected < 50:
        remaining = 50 - total_selected
        available = [q for q in all_questions if q not in 
                    random.sample(basic_questions, basic_count) + 
                    random.sample(intermediate_questions, intermediate_count) + 
                    random.sample(advanced_questions, advanced_count)]
        additional = random.sample(available, min(remaining, len(available)))
    else:
        additional = []
    
    # Select questions
    selected_questions = (
        random.sample(basic_questions, basic_count) +
        random.sample(intermediate_questions, intermediate_count) +
        random.sample(advanced_questions, advanced_count) +
        additional
    )
    
    # Shuffle final selection
    random.shuffle(selected_questions)
    return selected_questions[:50]
