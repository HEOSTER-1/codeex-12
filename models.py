from app import db
from flask_login import UserMixin
from datetime import datetime
from werkzeug.security import generate_password_hash, check_password_hash

class User(UserMixin, db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    roll_no = db.Column(db.Integer, nullable=False)
    grade = db.Column(db.Integer, nullable=False)
    section = db.Column(db.String(1), nullable=False)  # A or B
    password_hash = db.Column(db.String(256), nullable=False)
    is_admin = db.Column(db.Boolean, default=False)
    test_attempts = db.Column(db.Integer, default=1)  # Number of allowed attempts
    test_completed = db.Column(db.Boolean, default=False)
    registration_date = db.Column(db.DateTime, default=datetime.utcnow)
    is_featured = db.Column(db.Boolean, default=False)  # For leaderboard display
    
    # Relationships
    quiz_sessions = db.relationship('QuizSession', backref='student', lazy=True, cascade='all, delete-orphan')
    
    # Unique constraint for roll_no within grade and section
    __table_args__ = (db.UniqueConstraint('roll_no', 'grade', 'section', name='unique_roll_per_section'),)
    
    def set_password(self, password):
        self.password_hash = generate_password_hash(password)
    
    def check_password(self, password):
        return check_password_hash(self.password_hash, password)
    
    def can_take_quiz(self):
        completed_sessions = QuizSession.query.filter_by(
            student_id=self.id,
            is_completed=True
        ).count()
        return completed_sessions < self.test_attempts
    
    def get_latest_score(self):
        latest_session = QuizSession.query.filter_by(
            student_id=self.id,
            is_completed=True
        ).order_by(QuizSession.completed_at.desc()).first()
        return latest_session.score if latest_session else 0

class Question(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    grade = db.Column(db.Integer, nullable=False)
    topic = db.Column(db.String(100), nullable=False)
    difficulty = db.Column(db.String(20), nullable=False)  # basic, intermediate, advanced
    question_text = db.Column(db.Text, nullable=False)
    option_a = db.Column(db.String(200), nullable=False)
    option_b = db.Column(db.String(200), nullable=False)
    option_c = db.Column(db.String(200), nullable=False)
    option_d = db.Column(db.String(200), nullable=False)
    correct_answer = db.Column(db.String(1), nullable=False)  # A, B, C, or D
    explanation = db.Column(db.Text)

class QuizSession(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    student_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    started_at = db.Column(db.DateTime, default=datetime.utcnow)
    completed_at = db.Column(db.DateTime)
    is_completed = db.Column(db.Boolean, default=False)
    score = db.Column(db.Integer, default=0)
    total_questions = db.Column(db.Integer, default=50)
    time_taken = db.Column(db.Integer)  # in seconds
    
    # Relationships
    answers = db.relationship('QuizAnswer', backref='quiz_session', lazy=True, cascade='all, delete-orphan')

class QuizAnswer(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    quiz_session_id = db.Column(db.Integer, db.ForeignKey('quiz_session.id'), nullable=False)
    question_id = db.Column(db.Integer, db.ForeignKey('question.id'), nullable=False)
    selected_answer = db.Column(db.String(1))  # A, B, C, D or None if not answered
    is_correct = db.Column(db.Boolean, default=False)
    time_spent = db.Column(db.Integer, default=0)  # seconds spent on this question
    
    # Relationships
    question = db.relationship('Question', backref='quiz_answers')

class SystemStats(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    total_students = db.Column(db.Integer, default=0)
    total_tests_taken = db.Column(db.Integer, default=0)
    average_score = db.Column(db.Float, default=0.0)
    last_updated = db.Column(db.DateTime, default=datetime.utcnow)
