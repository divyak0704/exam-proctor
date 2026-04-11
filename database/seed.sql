-- ============================================================
-- AI-Powered Online Examination System - Seed Data
-- CSE Subjects, Topics, Sample Questions, and Default Admin
-- ============================================================

-- ============================================================
-- DEFAULT ADMIN (password: admin123)
-- BCrypt hash of 'admin123'
-- ============================================================
INSERT INTO users (user_id, full_name, email, password_hash, role)
VALUES ('ADM20260001', 'System Administrator', 'admin@examproctor.com',
        '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'ADMIN');

INSERT INTO admins (user_id, admin_id) VALUES (1, 'ADM20260001');

-- DEFAULT FACULTY (password: faculty123)
INSERT INTO users (user_id, full_name, email, password_hash, role)
VALUES ('FAC20260001', 'Dr. Rajesh Kumar', 'rajesh@examproctor.com',
        '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'FACULTY');

INSERT INTO faculty (user_id, faculty_id, department, designation, is_approved)
VALUES (2, 'FAC20260001', 'Computer Science & Engineering', 'Associate Professor', TRUE);

-- DEFAULT STUDENT (password: student123)
INSERT INTO users (user_id, full_name, email, password_hash, role)
VALUES ('STU20260001', 'Ananya Sharma', 'ananya@examproctor.com',
        '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'STUDENT');

INSERT INTO students (user_id, student_id, department, year_semester)
VALUES (3, 'STU20260001', 'Computer Science & Engineering', '4th Year / 8th Semester');

-- ============================================================
-- CSE SUBJECTS
-- ============================================================
INSERT INTO subjects (subject_code, subject_name, description) VALUES
('CS101', 'Data Structures', 'Fundamental data structures and algorithms'),
('CS102', 'Database Management Systems', 'Relational databases, SQL, normalization'),
('CS103', 'Operating Systems', 'Process management, memory, file systems'),
('CS104', 'Computer Networks', 'Network protocols, architecture, security'),
('CS105', 'Object-Oriented Programming (Java)', 'OOP principles using Java'),
('CS106', 'Software Engineering', 'SDLC, methodologies, design patterns'),
('CS107', 'Web Technology', 'HTML, CSS, JS, servlets, web frameworks'),
('CS108', 'Cyber Security', 'Network security, cryptography, threats'),
('CS109', 'Python Programming', 'Python fundamentals and applications'),
('CS110', 'Machine Learning', 'ML algorithms, supervised and unsupervised'),
('CS111', 'Compiler Design', 'Lexical analysis, parsing, code generation'),
('CS112', 'Cloud Computing', 'Virtualization, cloud services, deployment');

-- ============================================================
-- TOPICS (2 per subject)
-- ============================================================
INSERT INTO topics (subject_id, topic_name, description) VALUES
(1, 'Arrays & Linked Lists', 'Linear data structures'),
(1, 'Trees & Graphs', 'Non-linear data structures'),
(2, 'SQL & Normalization', 'Structured Query Language and database normalization'),
(2, 'Transactions & Concurrency', 'ACID properties and concurrency control'),
(3, 'Process Management', 'Scheduling, synchronization, deadlocks'),
(3, 'Memory Management', 'Paging, segmentation, virtual memory'),
(4, 'OSI & TCP/IP Model', 'Network layered architecture'),
(4, 'Routing & Protocols', 'IP routing, DNS, HTTP'),
(5, 'OOP Fundamentals', 'Classes, inheritance, polymorphism'),
(5, 'Exception Handling & Collections', 'Java error handling and collection framework'),
(6, 'SDLC Models', 'Waterfall, Agile, Spiral'),
(6, 'Software Testing', 'Unit, integration, system testing'),
(7, 'HTML/CSS/JS', 'Frontend web technologies'),
(7, 'Servlets & JSP', 'Java server-side web development'),
(8, 'Cryptography', 'Encryption, decryption, hashing'),
(8, 'Network Security', 'Firewalls, IDS, secure protocols'),
(9, 'Python Basics', 'Variables, data types, control flow'),
(9, 'Python Libraries', 'NumPy, Pandas, Matplotlib'),
(10, 'Supervised Learning', 'Classification and regression'),
(10, 'Unsupervised Learning', 'Clustering and dimensionality reduction'),
(11, 'Lexical Analysis', 'Tokenization and regular expressions'),
(11, 'Parsing Techniques', 'Top-down and bottom-up parsing'),
(12, 'Cloud Service Models', 'IaaS, PaaS, SaaS'),
(12, 'Virtualization', 'Hypervisors, containers, Docker');

-- ============================================================
-- SAMPLE MCQ QUESTIONS (50 questions)
-- ============================================================

-- Data Structures (5 questions)
INSERT INTO questions (question_id, subject_id, topic_id, question_text, option_a, option_b, option_c, option_d, correct_answer, marks, difficulty) VALUES
('Q001', 1, 1, 'What is the time complexity of accessing an element in an array by index?', 'O(1)', 'O(n)', 'O(log n)', 'O(n²)', 'A', 2, 'EASY'),
('Q002', 1, 1, 'Which data structure uses LIFO principle?', 'Queue', 'Stack', 'Array', 'Linked List', 'B', 2, 'EASY'),
('Q003', 1, 2, 'What is the maximum number of nodes at level k of a binary tree?', '2^k', '2^(k-1)', '2^(k+1)', 'k^2', 'A', 2, 'MEDIUM'),
('Q004', 1, 2, 'Which traversal of a BST gives elements in sorted order?', 'Preorder', 'Inorder', 'Postorder', 'Level order', 'B', 2, 'EASY'),
('Q005', 1, 1, 'Which data structure is used in BFS traversal?', 'Stack', 'Queue', 'Priority Queue', 'Deque', 'B', 2, 'MEDIUM');

-- DBMS (5 questions)
INSERT INTO questions (question_id, subject_id, topic_id, question_text, option_a, option_b, option_c, option_d, correct_answer, marks, difficulty) VALUES
('Q006', 2, 3, 'What does ACID stand for in database transactions?', 'Atomicity, Consistency, Isolation, Durability', 'Association, Completion, Isolation, Data', 'Atomicity, Concurrency, Integrity, Durability', 'All Correct Information Data', 'A', 2, 'EASY'),
('Q007', 2, 3, 'Which normal form eliminates transitive dependency?', '1NF', '2NF', '3NF', 'BCNF', 'C', 2, 'MEDIUM'),
('Q008', 2, 4, 'Which SQL command is used to remove all rows from a table without logging?', 'DELETE', 'DROP', 'TRUNCATE', 'REMOVE', 'C', 2, 'MEDIUM'),
('Q009', 2, 3, 'What is a foreign key?', 'A primary key in another table', 'A key that references primary key of another table', 'A unique key', 'An index', 'B', 2, 'EASY'),
('Q010', 2, 4, 'Which isolation level prevents dirty reads?', 'READ UNCOMMITTED', 'READ COMMITTED', 'SERIALIZABLE', 'Both B and C', 'D', 2, 'HARD');

-- Operating Systems (5 questions)
INSERT INTO questions (question_id, subject_id, topic_id, question_text, option_a, option_b, option_c, option_d, correct_answer, marks, difficulty) VALUES
('Q011', 3, 5, 'Which scheduling algorithm may cause starvation?', 'Round Robin', 'FCFS', 'Shortest Job First', 'All of above', 'C', 2, 'MEDIUM'),
('Q012', 3, 5, 'What is a deadlock?', 'A process that runs forever', 'Two or more processes waiting for each other', 'A terminated process', 'A sleeping process', 'B', 2, 'EASY'),
('Q013', 3, 6, 'Which memory management technique divides memory into fixed-size blocks?', 'Paging', 'Segmentation', 'Swapping', 'Compaction', 'A', 2, 'EASY'),
('Q014', 3, 6, 'What is thrashing?', 'Excessive CPU usage', 'Excessive paging activity', 'Memory overflow', 'Disk failure', 'B', 2, 'MEDIUM'),
('Q015', 3, 5, 'Which of the following is NOT a necessary condition for deadlock?', 'Mutual Exclusion', 'Hold and Wait', 'Preemption', 'Circular Wait', 'C', 2, 'HARD');

-- Computer Networks (5 questions)
INSERT INTO questions (question_id, subject_id, topic_id, question_text, option_a, option_b, option_c, option_d, correct_answer, marks, difficulty) VALUES
('Q016', 4, 7, 'How many layers does the OSI model have?', '5', '6', '7', '4', 'C', 2, 'EASY'),
('Q017', 4, 7, 'Which layer of OSI is responsible for routing?', 'Data Link', 'Network', 'Transport', 'Session', 'B', 2, 'EASY'),
('Q018', 4, 8, 'Which protocol is used for secure web browsing?', 'HTTP', 'FTP', 'HTTPS', 'SMTP', 'C', 2, 'EASY'),
('Q019', 4, 8, 'What port does HTTP use by default?', '21', '25', '443', '80', 'D', 2, 'EASY'),
('Q020', 4, 7, 'What is the purpose of ARP?', 'Map IP to MAC address', 'Map MAC to IP address', 'Route packets', 'Encrypt data', 'A', 2, 'MEDIUM');

-- OOP Java (5 questions)
INSERT INTO questions (question_id, subject_id, topic_id, question_text, option_a, option_b, option_c, option_d, correct_answer, marks, difficulty) VALUES
('Q021', 5, 9, 'Which OOP principle allows a class to inherit from another?', 'Encapsulation', 'Inheritance', 'Polymorphism', 'Abstraction', 'B', 2, 'EASY'),
('Q022', 5, 9, 'What is polymorphism?', 'Data hiding', 'Multiple inheritance', 'One interface many implementations', 'Code reuse', 'C', 2, 'MEDIUM'),
('Q023', 5, 10, 'Which keyword is used to handle exceptions in Java?', 'throw', 'try', 'catch', 'All of above', 'D', 2, 'EASY'),
('Q024', 5, 10, 'Which collection class implements a dynamic array in Java?', 'LinkedList', 'ArrayList', 'TreeSet', 'HashMap', 'B', 2, 'EASY'),
('Q025', 5, 9, 'What is abstraction in Java?', 'Hiding implementation details', 'Inheriting properties', 'Creating objects', 'Overloading methods', 'A', 2, 'MEDIUM');

-- Software Engineering (4 questions)
INSERT INTO questions (question_id, subject_id, topic_id, question_text, option_a, option_b, option_c, option_d, correct_answer, marks, difficulty) VALUES
('Q026', 6, 11, 'Which SDLC model is iterative and incremental?', 'Waterfall', 'Spiral', 'V-Model', 'Big Bang', 'B', 2, 'MEDIUM'),
('Q027', 6, 12, 'What type of testing verifies individual modules?', 'Unit Testing', 'Integration Testing', 'System Testing', 'UAT', 'A', 2, 'EASY'),
('Q028', 6, 11, 'What is Agile methodology?', 'A sequential process', 'An iterative development approach', 'A testing method', 'A deployment strategy', 'B', 2, 'EASY'),
('Q029', 6, 12, 'What is regression testing?', 'Testing new features', 'Retesting after changes', 'Performance testing', 'Security testing', 'B', 2, 'MEDIUM');

-- Web Technology (4 questions)
INSERT INTO questions (question_id, subject_id, topic_id, question_text, option_a, option_b, option_c, option_d, correct_answer, marks, difficulty) VALUES
('Q030', 7, 13, 'Which tag is used to create a hyperlink in HTML?', '<link>', '<a>', '<href>', '<url>', 'B', 2, 'EASY'),
('Q031', 7, 13, 'What does CSS stand for?', 'Computer Style Sheets', 'Cascading Style Sheets', 'Creative Style System', 'Colorful Style Sheets', 'B', 2, 'EASY'),
('Q032', 7, 14, 'Which method in HttpServlet handles GET requests?', 'doPost()', 'doGet()', 'service()', 'init()', 'B', 2, 'MEDIUM'),
('Q033', 7, 14, 'What is JSP?', 'Java Server Pages', 'Java Script Pages', 'Java Secure Protocol', 'Java Service Provider', 'A', 2, 'EASY');

-- Cyber Security (4 questions)
INSERT INTO questions (question_id, subject_id, topic_id, question_text, option_a, option_b, option_c, option_d, correct_answer, marks, difficulty) VALUES
('Q034', 8, 15, 'Which algorithm is used for asymmetric encryption?', 'AES', 'DES', 'RSA', 'Blowfish', 'C', 2, 'MEDIUM'),
('Q035', 8, 15, 'What is a hash function?', 'Encrypts data bidirectionally', 'Produces fixed-size output from variable input', 'Compresses files', 'Generates random numbers', 'B', 2, 'EASY'),
('Q036', 8, 16, 'What is a firewall?', 'Hardware component', 'Network security system', 'Virus scanner', 'Backup tool', 'B', 2, 'EASY'),
('Q037', 8, 16, 'What does IDS stand for?', 'Internet Data Service', 'Intrusion Detection System', 'Internal Data System', 'IP Detection Service', 'B', 2, 'EASY');

-- Python (4 questions)
INSERT INTO questions (question_id, subject_id, topic_id, question_text, option_a, option_b, option_c, option_d, correct_answer, marks, difficulty) VALUES
('Q038', 9, 17, 'Which keyword is used to define a function in Python?', 'function', 'func', 'def', 'define', 'C', 2, 'EASY'),
('Q039', 9, 17, 'What is the output of print(type(5))?', '<class ''float''>', '<class ''int''>', '<class ''str''>', '<class ''num''>', 'B', 2, 'EASY'),
('Q040', 9, 18, 'Which library is used for numerical computing in Python?', 'Pandas', 'NumPy', 'Matplotlib', 'Scikit-learn', 'B', 2, 'EASY'),
('Q041', 9, 18, 'Which library is used for data visualization?', 'NumPy', 'Pandas', 'Matplotlib', 'SciPy', 'C', 2, 'EASY');

-- Machine Learning (4 questions)
INSERT INTO questions (question_id, subject_id, topic_id, question_text, option_a, option_b, option_c, option_d, correct_answer, marks, difficulty) VALUES
('Q042', 10, 19, 'Which is a supervised learning algorithm?', 'K-Means', 'PCA', 'Linear Regression', 'DBSCAN', 'C', 2, 'EASY'),
('Q043', 10, 19, 'What is overfitting?', 'Model performs well on test data', 'Model performs well on training but poorly on test', 'Model is too simple', 'Model has low variance', 'B', 2, 'MEDIUM'),
('Q044', 10, 20, 'Which algorithm is used for clustering?', 'Decision Tree', 'K-Means', 'SVM', 'Naive Bayes', 'B', 2, 'EASY'),
('Q045', 10, 20, 'What is PCA used for?', 'Classification', 'Dimensionality Reduction', 'Clustering', 'Regression', 'B', 2, 'MEDIUM');

-- Compiler Design (3 questions)
INSERT INTO questions (question_id, subject_id, topic_id, question_text, option_a, option_b, option_c, option_d, correct_answer, marks, difficulty) VALUES
('Q046', 11, 21, 'What is the first phase of a compiler?', 'Syntax Analysis', 'Semantic Analysis', 'Lexical Analysis', 'Code Generation', 'C', 2, 'EASY'),
('Q047', 11, 21, 'What does a lexer produce?', 'Parse tree', 'Tokens', 'Object code', 'Symbol table', 'B', 2, 'EASY'),
('Q048', 11, 22, 'Which parsing is done using recursive descent?', 'Bottom-up', 'Top-down', 'LR parsing', 'LALR parsing', 'B', 2, 'MEDIUM');

-- Cloud Computing (2 questions)
INSERT INTO questions (question_id, subject_id, topic_id, question_text, option_a, option_b, option_c, option_d, correct_answer, marks, difficulty) VALUES
('Q049', 12, 23, 'Which cloud service model provides virtual machines?', 'SaaS', 'PaaS', 'IaaS', 'FaaS', 'C', 2, 'EASY'),
('Q050', 12, 24, 'What is Docker?', 'A virtual machine', 'A containerization platform', 'A cloud provider', 'A programming language', 'B', 2, 'EASY');

-- ============================================================
-- SAMPLE EXAM
-- ============================================================
INSERT INTO exams (exam_id, title, subject_id, topic_id, duration_minutes, total_marks,
                   start_datetime, end_datetime, num_questions, negative_marking,
                   fullscreen_required, proctoring_enabled, allowed_attempts, status, created_by)
VALUES ('EXAM-CSE-2026-001', 'Data Structures & Algorithms - Mid Term', 1, NULL, 30, 10,
        '2026-03-14 00:00:00', '2026-12-31 23:59:59', 5, FALSE,
        TRUE, TRUE, 1, 'PUBLISHED', 2);

-- Assign questions to exam
INSERT INTO exam_questions (exam_id, question_id, question_order, marks) VALUES
(1, 1, 1, 2), (1, 2, 2, 2), (1, 3, 3, 2), (1, 4, 4, 2), (1, 5, 5, 2);
