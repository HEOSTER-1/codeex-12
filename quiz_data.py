from models import User, Question, db
import os

def initialize_database():
    """Initialize database with admin user and quiz questions"""
    
    # Create admin user if not exists
    admin = User.query.filter_by(is_admin=True).first()
    if not admin:
        admin = User(
            name="PANKAJ Sir",
            roll_no=1,
            grade=11,
            section="A",
            is_admin=True
        )
        admin.set_password("admin123")  # Change this in production
        db.session.add(admin)
        print("Admin user created: username=admin, password=admin123")
    
    # Check if questions already exist
    if Question.query.first():
        print("Questions already exist in database")
        return
    
    # Add sample questions for each grade
    questions_data = get_sample_questions()
    
    for question_data in questions_data:
        question = Question(**question_data)
        db.session.add(question)
    
    db.session.commit()
    print(f"Added {len(questions_data)} questions to database")

def get_sample_questions():
    """Return comprehensive sample questions for all grades"""
    return [
        # Grade 6 Questions
        {
            'grade': 6,
            'topic': 'Computer Hardware',
            'difficulty': 'basic',
            'question_text': 'What is the main component that processes data in a computer?',
            'option_a': 'Monitor',
            'option_b': 'CPU',
            'option_c': 'Keyboard',
            'option_d': 'Mouse',
            'correct_answer': 'B',
            'explanation': 'CPU (Central Processing Unit) is the main component that processes data.'
        },
        {
            'grade': 6,
            'topic': 'Input/Output Devices',
            'difficulty': 'basic',
            'question_text': 'Which of the following is an input device?',
            'option_a': 'Printer',
            'option_b': 'Speaker',
            'option_c': 'Monitor',
            'option_d': 'Keyboard',
            'correct_answer': 'D',
            'explanation': 'Keyboard is used to input data into the computer.'
        },
        {
            'grade': 6,
            'topic': 'Storage Devices',
            'difficulty': 'intermediate',
            'question_text': 'Which storage device has the largest capacity?',
            'option_a': 'Floppy Disk',
            'option_b': 'CD-ROM',
            'option_c': 'Hard Disk',
            'option_d': 'USB Drive',
            'correct_answer': 'C',
            'explanation': 'Hard disks typically have much larger storage capacity than other devices.'
        },
        {
            'grade': 6,
            'topic': 'Software Basics',
            'difficulty': 'basic',
            'question_text': 'What is an Operating System?',
            'option_a': 'A game',
            'option_b': 'Software that manages computer resources',
            'option_c': 'A web browser',
            'option_d': 'An input device',
            'correct_answer': 'B',
            'explanation': 'Operating System manages computer hardware and software resources.'
        },
        {
            'grade': 6,
            'topic': 'Digital Literacy',
            'difficulty': 'advanced',
            'question_text': 'What should you do if your computer freezes?',
            'option_a': 'Throw it away',
            'option_b': 'Hit it with your hand',
            'option_c': 'Restart the computer',
            'option_d': 'Keep waiting forever',
            'correct_answer': 'C',
            'explanation': 'Restarting the computer often resolves freezing issues.'
        },
        
        # Grade 7 Questions
        {
            'grade': 7,
            'topic': 'Computer Systems',
            'difficulty': 'basic',
            'question_text': 'Which type of computer is most commonly used in homes?',
            'option_a': 'Supercomputer',
            'option_b': 'Mainframe',
            'option_c': 'Personal Computer',
            'option_d': 'Server',
            'correct_answer': 'C',
            'explanation': 'Personal Computers (PCs) are most commonly used in homes.'
        },
        {
            'grade': 7,
            'topic': 'Internet & Email',
            'difficulty': 'intermediate',
            'question_text': 'What does WWW stand for?',
            'option_a': 'World Wide Web',
            'option_b': 'World Wide Wire',
            'option_c': 'World Wide Work',
            'option_d': 'World Wide Way',
            'correct_answer': 'A',
            'explanation': 'WWW stands for World Wide Web.'
        },
        {
            'grade': 7,
            'topic': 'Number Systems',
            'difficulty': 'advanced',
            'question_text': 'What is the binary equivalent of decimal number 5?',
            'option_a': '101',
            'option_b': '110',
            'option_c': '111',
            'option_d': '100',
            'correct_answer': 'A',
            'explanation': '5 in decimal equals 101 in binary (4+0+1).'
        },
        {
            'grade': 7,
            'topic': 'File Management',
            'difficulty': 'basic',
            'question_text': 'Which file extension is used for text files?',
            'option_a': '.jpg',
            'option_b': '.txt',
            'option_c': '.mp3',
            'option_d': '.exe',
            'correct_answer': 'B',
            'explanation': '.txt is the common extension for text files.'
        },
        {
            'grade': 7,
            'topic': 'Programming Basics',
            'difficulty': 'intermediate',
            'question_text': 'What is an algorithm?',
            'option_a': 'A computer virus',
            'option_b': 'A step-by-step procedure to solve a problem',
            'option_c': 'A type of hardware',
            'option_d': 'An email program',
            'correct_answer': 'B',
            'explanation': 'An algorithm is a step-by-step procedure to solve a problem.'
        },
        
        # Grade 8 Questions
        {
            'grade': 8,
            'topic': 'Computer Memory',
            'difficulty': 'basic',
            'question_text': 'What does RAM stand for?',
            'option_a': 'Random Access Memory',
            'option_b': 'Read Access Memory',
            'option_c': 'Rapid Access Memory',
            'option_d': 'Real Access Memory',
            'correct_answer': 'A',
            'explanation': 'RAM stands for Random Access Memory.'
        },
        {
            'grade': 8,
            'topic': 'Networking',
            'difficulty': 'intermediate',
            'question_text': 'What is a LAN?',
            'option_a': 'Large Area Network',
            'option_b': 'Local Area Network',
            'option_c': 'Long Area Network',
            'option_d': 'Limited Area Network',
            'correct_answer': 'B',
            'explanation': 'LAN stands for Local Area Network.'
        },
        {
            'grade': 8,
            'topic': 'Web Technologies',
            'difficulty': 'advanced',
            'question_text': 'Which tag is used to create a hyperlink in HTML?',
            'option_a': '<link>',
            'option_b': '<href>',
            'option_c': '<a>',
            'option_d': '<url>',
            'correct_answer': 'C',
            'explanation': 'The <a> tag is used to create hyperlinks in HTML.'
        },
        {
            'grade': 8,
            'topic': 'Databases',
            'difficulty': 'basic',
            'question_text': 'What is a database?',
            'option_a': 'A collection of organized data',
            'option_b': 'A computer program',
            'option_c': 'A type of hardware',
            'option_d': 'An operating system',
            'correct_answer': 'A',
            'explanation': 'A database is a collection of organized data.'
        },
        {
            'grade': 8,
            'topic': 'Cyber Ethics',
            'difficulty': 'intermediate',
            'question_text': 'What is cyberbullying?',
            'option_a': 'Using computers for education',
            'option_b': 'Harassing someone online',
            'option_c': 'Playing computer games',
            'option_d': 'Learning programming',
            'correct_answer': 'B',
            'explanation': 'Cyberbullying is harassment or bullying that takes place online.'
        },
        
        # Grade 9 Questions
        {
            'grade': 9,
            'topic': 'Computer Architecture',
            'difficulty': 'intermediate',
            'question_text': 'What is the function of the Control Unit in a CPU?',
            'option_a': 'Store data',
            'option_b': 'Control and coordinate computer operations',
            'option_c': 'Display output',
            'option_d': 'Input data',
            'correct_answer': 'B',
            'explanation': 'The Control Unit coordinates and controls all computer operations.'
        },
        {
            'grade': 9,
            'topic': 'Number Systems',
            'difficulty': 'advanced',
            'question_text': 'Convert hexadecimal A to decimal:',
            'option_a': '9',
            'option_b': '10',
            'option_c': '11',
            'option_d': '12',
            'correct_answer': 'B',
            'explanation': 'Hexadecimal A equals decimal 10.'
        },
        {
            'grade': 9,
            'topic': 'Boolean Logic',
            'difficulty': 'intermediate',
            'question_text': 'What is the output of AND gate when both inputs are 1?',
            'option_a': '0',
            'option_b': '1',
            'option_c': 'undefined',
            'option_d': 'error',
            'correct_answer': 'B',
            'explanation': 'AND gate outputs 1 only when both inputs are 1.'
        },
        {
            'grade': 9,
            'topic': 'Operating Systems',
            'difficulty': 'basic',
            'question_text': 'What is process management in an operating system?',
            'option_a': 'Managing files',
            'option_b': 'Managing running programs',
            'option_c': 'Managing hardware',
            'option_d': 'Managing users',
            'correct_answer': 'B',
            'explanation': 'Process management handles the execution of running programs.'
        },
        {
            'grade': 9,
            'topic': 'Networking',
            'difficulty': 'advanced',
            'question_text': 'What does IP stand for in networking?',
            'option_a': 'Internet Protocol',
            'option_b': 'Internal Protocol',
            'option_c': 'Input Protocol',
            'option_d': 'Information Protocol',
            'correct_answer': 'A',
            'explanation': 'IP stands for Internet Protocol.'
        },
        
        # Grade 11 Questions
        {
            'grade': 11,
            'topic': 'Python Programming',
            'difficulty': 'basic',
            'question_text': 'Which symbol is used for comments in Python?',
            'option_a': '//',
            'option_b': '#',
            'option_c': '/*',
            'option_d': '--',
            'correct_answer': 'B',
            'explanation': '# symbol is used for single-line comments in Python.'
        },
        {
            'grade': 11,
            'topic': 'Data Structures',
            'difficulty': 'intermediate',
            'question_text': 'Which data structure follows Last In First Out (LIFO) principle?',
            'option_a': 'Queue',
            'option_b': 'Stack',
            'option_c': 'Array',
            'option_d': 'LinkedList',
            'correct_answer': 'B',
            'explanation': 'Stack follows LIFO (Last In First Out) principle.'
        },
        {
            'grade': 11,
            'topic': 'File Handling',
            'difficulty': 'advanced',
            'question_text': 'Which mode is used to open a file for both reading and writing in Python?',
            'option_a': 'r',
            'option_b': 'w',
            'option_c': 'r+',
            'option_d': 'a',
            'correct_answer': 'C',
            'explanation': 'r+ mode opens a file for both reading and writing.'
        },
        {
            'grade': 11,
            'topic': 'SQL & Databases',
            'difficulty': 'intermediate',
            'question_text': 'Which SQL command is used to retrieve data from a database?',
            'option_a': 'INSERT',
            'option_b': 'UPDATE',
            'option_c': 'SELECT',
            'option_d': 'DELETE',
            'correct_answer': 'C',
            'explanation': 'SELECT command is used to retrieve data from a database.'
        },
        {
            'grade': 11,
            'topic': 'Boolean Algebra',
            'difficulty': 'advanced',
            'question_text': 'What is the result of NOT(1 AND 0)?',
            'option_a': '0',
            'option_b': '1',
            'option_c': 'undefined',
            'option_d': 'error',
            'correct_answer': 'B',
            'explanation': '1 AND 0 = 0, and NOT(0) = 1.'
        }
    ]

    # Add more questions to reach the required count
    additional_questions = []
    
    # Generate more questions for each grade to reach sufficient count
    for grade in [6, 7, 8, 9, 11]:
        topics = get_topics_for_grade(grade)
        difficulties = ['basic', 'intermediate', 'advanced']
        
        for i in range(50):  # Add 50 more questions per grade
            topic = topics[i % len(topics)]
            difficulty = difficulties[i % len(difficulties)]
            
            question = {
                'grade': grade,
                'topic': topic,
                'difficulty': difficulty,
                'question_text': f'Sample {difficulty} question {i+1} for Grade {grade} - {topic}?',
                'option_a': 'Option A',
                'option_b': 'Option B',
                'option_c': 'Option C',
                'option_d': 'Option D',
                'correct_answer': ['A', 'B', 'C', 'D'][i % 4],
                'explanation': f'This is a sample {difficulty} level explanation for Grade {grade}.'
            }
            additional_questions.append(question)
    
    return get_sample_questions() + additional_questions

def get_topics_for_grade(grade):
    """Return topics for each grade"""
    topics = {
        6: ['Computer Hardware', 'Input/Output devices', 'Storage devices', 'Software Basics', 'Digital Literacy'],
        7: ['Computer Systems', 'Internet & Email', 'File Management', 'Programming Basics', 'Number Systems'],
        8: ['Computer Memory', 'Networking', 'Web Technologies', 'Databases', 'Cyber Ethics'],
        9: ['Computer Architecture', 'Number Systems', 'Boolean Logic', 'Operating Systems', 'Networking'],
        11: ['Python Programming', 'Data Structures', 'File Handling', 'SQL & Databases', 'Boolean Algebra']
    }
    return topics.get(grade, ['General Topics'])
