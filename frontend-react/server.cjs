/**
 * Mock API Server for AI-Powered Exam Proctor System
 * This simulates the Java Servlet backend so the React frontend can work
 * without needing Tomcat + PostgreSQL.
 * 
 * Run: node server.cjs
 * It runs on port 3001 and the Vite proxy will forward /api/* to it.
 */

const express = require('express');
const cors = require('cors');
const session = require('express-session');
const bcrypt = require('bcryptjs');

const app = express();
const PORT = 3001;

app.use(cors({ origin: 'http://localhost:5173', credentials: true }));
app.use(express.json());
app.use(session({
  secret: 'exam-proctor-secret-key-2026',
  resave: false,
  saveUninitialized: false,
  cookie: { secure: false, maxAge: 3600000 }
}));

// ============ IN-MEMORY DATABASE ============
let nextId = 100;
const genId = () => ++nextId;

const users = [
  { id: 1, userId: 'ADM20260001', fullName: 'Dr. Admin Kumar', email: 'admin@examproctor.com', password: bcrypt.hashSync('admin123', 10), role: 'ADMIN', active: true, department: 'Administration', createdAt: '2026-01-01T00:00:00' },
  { id: 2, userId: 'FAC20260001', fullName: 'Dr. Rajesh Sharma', email: 'rajesh@examproctor.com', password: bcrypt.hashSync('faculty123', 10), role: 'FACULTY', active: true, department: 'Computer Science & Engineering', createdAt: '2026-01-01T00:00:00' },
  { id: 3, userId: 'FAC20260002', fullName: 'Prof. Priya Nair', email: 'priya@examproctor.com', password: bcrypt.hashSync('faculty123', 10), role: 'FACULTY', active: true, department: 'Computer Science & Engineering', createdAt: '2026-01-02T00:00:00' },
  { id: 4, userId: 'STU20260001', fullName: 'Ananya Gupta', email: 'ananya@examproctor.com', password: bcrypt.hashSync('student123', 10), role: 'STUDENT', active: true, department: 'Computer Science & Engineering', yearSemester: '4th Year / 8th Semester', createdAt: '2026-01-05T00:00:00' },
  { id: 5, userId: 'STU20260002', fullName: 'Vikram Singh', email: 'vikram@examproctor.com', password: bcrypt.hashSync('student123', 10), role: 'STUDENT', active: true, department: 'Computer Science & Engineering', yearSemester: '4th Year / 8th Semester', createdAt: '2026-01-06T00:00:00' },
];

const subjects = [
  { id: 1, subjectName: 'Data Structures', subjectCode: 'CS201' },
  { id: 2, subjectName: 'Algorithms', subjectCode: 'CS301' },
  { id: 3, subjectName: 'Database Management', subjectCode: 'CS302' },
  { id: 4, subjectName: 'Operating Systems', subjectCode: 'CS303' },
  { id: 5, subjectName: 'Computer Networks', subjectCode: 'CS401' },
  { id: 6, subjectName: 'Software Engineering', subjectCode: 'CS402' },
  { id: 7, subjectName: 'Artificial Intelligence', subjectCode: 'CS501' },
  { id: 8, subjectName: 'Machine Learning', subjectCode: 'CS502' },
  { id: 9, subjectName: 'Web Technologies', subjectCode: 'CS304' },
  { id: 10, subjectName: 'Compiler Design', subjectCode: 'CS403' },
  { id: 11, subjectName: 'Theory of Computation', subjectCode: 'CS305' },
  { id: 12, subjectName: 'Cyber Security', subjectCode: 'CS503' },
  { id: 13, subjectName: 'Computer Science & Engineering', subjectCode: 'CSE101' },
];

const topics = [
  { id: 1, subjectId: 1, topicName: 'Arrays & Linked Lists' },
  { id: 2, subjectId: 1, topicName: 'Trees & Graphs' },
  { id: 3, subjectId: 2, topicName: 'Sorting & Searching' },
  { id: 4, subjectId: 2, topicName: 'Dynamic Programming' },
  { id: 5, subjectId: 3, topicName: 'SQL & Normalization' },
  { id: 6, subjectId: 3, topicName: 'Transaction Management' },
  { id: 7, subjectId: 4, topicName: 'Process Management' },
  { id: 8, subjectId: 4, topicName: 'Memory Management' },
  { id: 9, subjectId: 5, topicName: 'TCP/IP & OSI Model' },
  { id: 10, subjectId: 5, topicName: 'Network Security' },
  { id: 11, subjectId: 7, topicName: 'Search Algorithms' },
  { id: 12, subjectId: 7, topicName: 'Neural Networks' },
  { id: 13, subjectId: 9, topicName: 'HTML/CSS/JavaScript' },
  { id: 14, subjectId: 9, topicName: 'React & Frameworks' },
  { id: 15, subjectId: 13, topicName: 'Introduction to Computing' },
  { id: 16, subjectId: 13, topicName: 'Digital Logic' },
];

let questionIdCounter = 50;
const questions = [
  { id: 1, questionId: 'QUE20260001', subjectId: 1, topicId: 1, subjectName: 'Data Structures', topicName: 'Arrays & Linked Lists', questionText: 'What is the time complexity of accessing an element in an array by index?', optionA: 'O(1)', optionB: 'O(n)', optionC: 'O(log n)', optionD: 'O(n²)', correctAnswer: 'A', marks: 2, difficulty: 'EASY' },
  { id: 2, questionId: 'QUE20260002', subjectId: 1, topicId: 1, subjectName: 'Data Structures', topicName: 'Arrays & Linked Lists', questionText: 'Which data structure uses LIFO principle?', optionA: 'Queue', optionB: 'Stack', optionC: 'Array', optionD: 'Linked List', correctAnswer: 'B', marks: 2, difficulty: 'EASY' },
  { id: 3, questionId: 'QUE20260003', subjectId: 1, topicId: 2, subjectName: 'Data Structures', topicName: 'Trees & Graphs', questionText: 'What is the maximum number of children a binary tree node can have?', optionA: '1', optionB: '2', optionC: '3', optionD: 'Unlimited', correctAnswer: 'B', marks: 2, difficulty: 'EASY' },
  { id: 4, questionId: 'QUE20260004', subjectId: 1, topicId: 2, subjectName: 'Data Structures', topicName: 'Trees & Graphs', questionText: 'Which traversal of a BST gives nodes in sorted order?', optionA: 'Preorder', optionB: 'Postorder', optionC: 'Inorder', optionD: 'Level order', correctAnswer: 'C', marks: 2, difficulty: 'MEDIUM' },
  { id: 5, questionId: 'QUE20260005', subjectId: 2, topicId: 3, subjectName: 'Algorithms', topicName: 'Sorting & Searching', questionText: 'What is the worst-case time complexity of QuickSort?', optionA: 'O(n log n)', optionB: 'O(n²)', optionC: 'O(n)', optionD: 'O(log n)', correctAnswer: 'B', marks: 2, difficulty: 'MEDIUM' },
  { id: 6, questionId: 'QUE20260006', subjectId: 2, topicId: 3, subjectName: 'Algorithms', topicName: 'Sorting & Searching', questionText: 'Binary Search requires the array to be:', optionA: 'Empty', optionB: 'Reversed', optionC: 'Sorted', optionD: 'Random', correctAnswer: 'C', marks: 2, difficulty: 'EASY' },
  { id: 7, questionId: 'QUE20260007', subjectId: 2, topicId: 4, subjectName: 'Algorithms', topicName: 'Dynamic Programming', questionText: 'Dynamic Programming is used when the problem has:', optionA: 'No subproblems', optionB: 'Overlapping subproblems', optionC: 'Random inputs', optionD: 'No optimal solution', correctAnswer: 'B', marks: 2, difficulty: 'MEDIUM' },
  { id: 8, questionId: 'QUE20260008', subjectId: 3, topicId: 5, subjectName: 'Database Management', topicName: 'SQL & Normalization', questionText: 'Which normal form eliminates transitive dependency?', optionA: '1NF', optionB: '2NF', optionC: '3NF', optionD: 'BCNF', correctAnswer: 'C', marks: 2, difficulty: 'MEDIUM' },
  { id: 9, questionId: 'QUE20260009', subjectId: 3, topicId: 5, subjectName: 'Database Management', topicName: 'SQL & Normalization', questionText: 'SQL stands for:', optionA: 'Simple Query Language', optionB: 'Structured Query Language', optionC: 'Standard Query Logic', optionD: 'System Query Language', correctAnswer: 'B', marks: 2, difficulty: 'EASY' },
  { id: 10, questionId: 'QUE20260010', subjectId: 4, topicId: 7, subjectName: 'Operating Systems', topicName: 'Process Management', questionText: 'Which scheduling algorithm may cause starvation?', optionA: 'FCFS', optionB: 'Round Robin', optionC: 'Priority Scheduling', optionD: 'SJF', correctAnswer: 'C', marks: 2, difficulty: 'MEDIUM' },
  { id: 11, questionId: 'QUE20260011', subjectId: 4, topicId: 8, subjectName: 'Operating Systems', topicName: 'Memory Management', questionText: 'Which of the following is NOT a page replacement algorithm?', optionA: 'FIFO', optionB: 'LRU', optionC: 'Optimal', optionD: 'Round Robin', correctAnswer: 'D', marks: 2, difficulty: 'MEDIUM' },
  { id: 12, questionId: 'QUE20260012', subjectId: 5, topicId: 9, subjectName: 'Computer Networks', topicName: 'TCP/IP & OSI Model', questionText: 'How many layers does the OSI model have?', optionA: '5', optionB: '6', optionC: '7', optionD: '4', correctAnswer: 'C', marks: 2, difficulty: 'EASY' },
  { id: 13, questionId: 'QUE20260013', subjectId: 7, topicId: 11, subjectName: 'Artificial Intelligence', topicName: 'Search Algorithms', questionText: 'BFS uses which data structure?', optionA: 'Stack', optionB: 'Queue', optionC: 'Array', optionD: 'Heap', correctAnswer: 'B', marks: 2, difficulty: 'EASY' },
  { id: 14, questionId: 'QUE20260014', subjectId: 7, topicId: 12, subjectName: 'Artificial Intelligence', topicName: 'Neural Networks', questionText: 'What is the activation function that outputs 0 or 1?', optionA: 'ReLU', optionB: 'Sigmoid', optionC: 'Step Function', optionD: 'Tanh', correctAnswer: 'C', marks: 2, difficulty: 'MEDIUM' },
  { id: 15, questionId: 'QUE20260015', subjectId: 9, topicId: 13, subjectName: 'Web Technologies', topicName: 'HTML/CSS/JavaScript', questionText: 'Which tag defines a hyperlink in HTML?', optionA: '<link>', optionB: '<a>', optionC: '<href>', optionD: '<url>', correctAnswer: 'B', marks: 2, difficulty: 'EASY' },
  { id: 16, questionId: 'QUE20260016', subjectId: 1, topicId: 1, subjectName: 'Data Structures', topicName: 'Arrays & Linked Lists', questionText: 'Which traversal is used to copy a tree?', optionA: 'Preorder', optionB: 'Postorder', optionC: 'Inorder', optionD: 'LevelOrder', correctAnswer: 'A', marks: 2, difficulty: 'MEDIUM' },
  { id: 17, questionId: 'QUE20260017', subjectId: 13, topicId: 15, subjectName: 'Computer Science & Engineering', topicName: 'Introduction to Computing', questionText: 'Who is known as the father of modern computing?', optionA: 'Charles Babbage', optionB: 'Alan Turing', optionC: 'Ada Lovelace', optionD: 'John von Neumann', correctAnswer: 'B', marks: 2, difficulty: 'EASY' },
  { id: 18, questionId: 'QUE20260018', subjectId: 7, topicId: 11, subjectName: 'Artificial Intelligence', topicName: 'Search Algorithms', questionText: 'A* search algorithm is based on:', optionA: 'Breadth First Search', optionB: 'Depth First Search', optionC: 'Best First Search', optionD: 'Greedy Search', correctAnswer: 'C', marks: 2, difficulty: 'HARD' },
  { id: 19, questionId: 'QUE20260019', subjectId: 1, topicId: 2, subjectName: 'Data Structures', topicName: 'Trees & Graphs', questionText: 'Which algorithm is used to find Shortest Path in a weighted graph?', optionA: 'Dijkstra', optionB: 'Prim', optionC: 'Kruskal', optionD: 'BFS', correctAnswer: 'A', marks: 2, difficulty: 'HARD' },
];

let examIdCounter = 1;
const exams = [
  { id: 1, examId: 'EXAM-CS-2026-001', title: 'Data Structures Mid-Term Examination 2026', subjectId: 1, topicId: null, subjectName: 'Data Structures', topicName: null, durationMinutes: 30, totalMarks: 20, numQuestions: 10, startDatetime: '2026-01-15 09:00:00', endDatetime: '2026-12-31 23:59:59', status: 'PUBLISHED', proctoringEnabled: true, fullscreenRequired: true, negativeMarking: false, allowedAttempts: 2, createdBy: 2 },
  { id: 2, examId: 'EXAM-CS-2026-002', title: 'Algorithms & Complexity Quiz', subjectId: 2, topicId: null, subjectName: 'Algorithms', topicName: null, durationMinutes: 20, totalMarks: 10, numQuestions: 5, startDatetime: '2026-01-20 10:00:00', endDatetime: '2026-12-31 23:59:59', status: 'PUBLISHED', proctoringEnabled: true, fullscreenRequired: true, negativeMarking: false, allowedAttempts: 1, createdBy: 2 },
  { id: 3, examId: 'EXAM-CS-2026-003', title: 'Database Management Systems Final', subjectId: 3, topicId: null, subjectName: 'Database Management', topicName: null, durationMinutes: 45, totalMarks: 30, numQuestions: 15, startDatetime: '2026-02-01 14:00:00', endDatetime: '2026-12-31 23:59:59', status: 'PUBLISHED', proctoringEnabled: true, fullscreenRequired: true, negativeMarking: false, allowedAttempts: 1, createdBy: 3 },
  { id: 4, examId: 'EXAM-CSE-2026-004', title: 'Computer Science & Engineering Entrance Quiz', subjectId: 13, topicId: 15, subjectName: 'Computer Science & Engineering', topicName: 'Introduction to Computing', durationMinutes: 15, totalMarks: 10, numQuestions: 2, startDatetime: '2026-01-01 00:00:00', endDatetime: '2026-12-31 23:59:59', status: 'PUBLISHED', proctoringEnabled: true, fullscreenRequired: true, negativeMarking: false, allowedAttempts: 3, createdBy: 2 },
];

// Questions assigned to exams
const examQuestions = {
  1: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
  2: [5, 6, 7, 13, 14],
  3: [8, 9, 10, 11, 12],
  4: [17, 18],
};

let attemptIdCounter = 0;
const attempts = [];
const studentAnswers = {}; // attemptId -> { questionId: answer }
const proctoringLogs = []; // { attemptId, eventType, eventDescription, severity, riskPoints, timestamp, why, how, which }
const faceTemplates = {}; // studentId -> { faceImageData, faceDescriptor }

// ============ AUTH ENDPOINTS ============

app.post('/api/auth/registerStudent', (req, res) => {
  const { fullName, email, password, department, yearSemester } = req.body;
  if (!fullName || !email || !password) return res.json({ success: false, error: 'All fields are required' });
  if (users.find(u => u.email === email)) return res.json({ success: false, error: 'Email already registered' });

  const studentCount = users.filter(u => u.role === 'STUDENT').length + 1;
  const userId = `STU2026${String(studentCount).padStart(4, '0')}`;
  const user = {
    id: genId(), userId, fullName, email,
    password: bcrypt.hashSync(password, 10),
    role: 'STUDENT', active: true, department: department || 'CSE',
    yearSemester: yearSemester || '4th Year / 8th Semester',
    createdAt: new Date().toISOString()
  };
  users.push(user);
  console.log(`✅ New student registered: ${fullName} (${userId})`);
  res.json({ success: true, data: { studentId: userId, message: 'Registration successful' } });
});

app.post('/api/auth/registerFaculty', (req, res) => {
  const { fullName, email, password, department } = req.body;
  if (!fullName || !email || !password) return res.json({ success: false, error: 'All fields are required' });
  if (users.find(u => u.email === email)) return res.json({ success: false, error: 'Email already registered' });

  const facCount = users.filter(u => u.role === 'FACULTY').length + 1;
  const userId = `FAC2026${String(facCount).padStart(4, '0')}`;
  const user = {
    id: genId(), userId, fullName, email,
    password: bcrypt.hashSync(password, 10),
    role: 'FACULTY', active: true, department: department || 'CSE',
    createdAt: new Date().toISOString()
  };
  users.push(user);
  res.json({ success: true, data: { facultyId: userId, message: 'Registration successful' } });
});

app.post('/api/auth/login', (req, res) => {
  const { identifier, password } = req.body;
  const user = users.find(u => u.email === identifier || u.userId === identifier);
  if (!user) return res.json({ success: false, error: 'Invalid credentials. User not found.' });
  if (password && !bcrypt.compareSync(password, user.password)) return res.json({ success: false, error: 'Invalid password.' });
  if (!user.active) return res.json({ success: false, error: 'Account is deactivated. Contact admin.' });

  req.session.user = { id: user.id, userId: user.userId, fullName: user.fullName, email: user.email, role: user.role };
  console.log(`🔓 Login: ${user.fullName} (${user.role})`);
  res.json({ success: true, data: req.session.user });
});

app.post('/api/auth/logout', (req, res) => {
  req.session.destroy();
  res.json({ success: true });
});

app.get('/api/auth/me', (req, res) => {
  if (req.session.user) return res.json({ success: true, data: req.session.user });
  res.status(401).json({ success: false, error: 'Not authenticated' });
});

// ============ EXAM ENDPOINTS ============

app.get('/api/exams', (req, res) => {
  const published = exams.filter(e => e.status === 'PUBLISHED');
  res.json({ success: true, data: published });
});

app.get('/api/exams/subjects', (req, res) => {
  res.json({ success: true, data: subjects });
});

app.get('/api/exams/topics/:subjectId', (req, res) => {
  const filtered = topics.filter(t => t.subjectId === parseInt(req.params.subjectId));
  res.json({ success: true, data: filtered });
});

app.get('/api/exams/:id', (req, res) => {
  const exam = exams.find(e => e.id === parseInt(req.params.id));
  if (!exam) return res.json({ success: false, error: 'Exam not found' });
  res.json({ success: true, data: exam });
});

app.post('/api/exams/create', (req, res) => {
  const data = req.body;
  examIdCounter++;
  const exam = {
    id: genId(), 
    examId: data.examId || `EXAM-CS-2026-${String(examIdCounter + 3).padStart(3, '0')}`,
    title: data.title, subjectId: data.subjectId, topicId: data.topicId,
    subjectName: subjects.find(s => s.id === data.subjectId)?.subjectName || '',
    topicName: data.topicId ? topics.find(t => t.id === data.topicId)?.topicName : null,
    durationMinutes: data.durationMinutes || 30, totalMarks: data.totalMarks || 10,
    numQuestions: data.numQuestions || 5,
    startDatetime: data.startDatetime, endDatetime: data.endDatetime,
    status: 'DRAFT', proctoringEnabled: data.proctoringEnabled !== false,
    fullscreenRequired: data.fullscreenRequired !== false,
    negativeMarking: data.negativeMarking || false,
    allowedAttempts: data.allowedAttempts || 1,
    createdBy: req.session.user?.id || 2
  };
  exams.push(exam);
  examQuestions[exam.id] = [];
  console.log(`📝 Exam created: ${exam.title} (${exam.examId})`);
  res.json({ success: true, data: exam });
});

app.post('/api/exams/assignQuestions', (req, res) => {
  const { examId, questions: qs } = req.body;
  if (!examId || !qs) return res.json({ success: false, error: 'examId and questions required' });
  
  if (!examQuestions[examId]) examQuestions[examId] = [];
  
  qs.forEach(q => {
    if (!examQuestions[examId].includes(q.questionId)) {
      examQuestions[examId].push(q.questionId);
    }
  });

  const exam = exams.find(e => e.id === examId);
  if (exam) {
    exam.numQuestions = examQuestions[examId].length;
    exam.durationMinutes = exam.numQuestions;
    exam.totalMarks = exam.numQuestions * 2;
  }
  res.json({ success: true, data: { assigned: examQuestions[examId].length } });
});

app.post('/api/exams/publish/:id', (req, res) => {
  const exam = exams.find(e => e.id === parseInt(req.params.id));
  if (!exam) return res.json({ success: false, error: 'Exam not found' });
  exam.status = 'PUBLISHED';
  console.log(`✅ Exam published: ${exam.title}`);
  res.json({ success: true, data: exam });
});

// Moved subjects and topics routes up to prevent :id collision

// ============ QUESTION ENDPOINTS ============

app.get('/api/questions/all', (req, res) => {
  res.json({ success: true, data: questions });
});

app.get('/api/questions/byExam', (req, res) => {
  const examId = parseInt(req.query.examId);
  const qIds = examQuestions[examId] || [];
  // If no questions assigned, return some default questions
  const examQs = qIds.length > 0 
    ? questions.filter(q => qIds.includes(q.id))
    : questions.slice(0, 5);
  res.json({ success: true, data: examQs });
});

app.get('/api/questions/byTopic', (req, res) => {
  const topicId = parseInt(req.query.topicId);
  res.json({ success: true, data: questions.filter(q => q.topicId === topicId) });
});

app.get('/api/questions/bySubject', (req, res) => {
  const subjectId = parseInt(req.query.subjectId);
  res.json({ success: true, data: questions.filter(q => q.subjectId === subjectId) });
});

app.post('/api/questions/create', (req, res) => {
  const data = req.body;
  questionIdCounter++;
  const q = {
    id: genId(), questionId: `QUE2026${String(questionIdCounter).padStart(4, '0')}`,
    subjectId: data.subjectId, topicId: data.topicId,
    subjectName: subjects.find(s => s.id === data.subjectId)?.subjectName || '',
    topicName: topics.find(t => t.id === data.topicId)?.topicName || '',
    questionText: data.questionText, optionA: data.optionA, optionB: data.optionB,
    optionC: data.optionC, optionD: data.optionD, correctAnswer: data.correctAnswer,
    marks: data.marks || 2, difficulty: data.difficulty || 'MEDIUM'
  };
  questions.push(q);
  console.log(`❓ Question added: ${q.questionId}`);
  res.json({ success: true, data: q });
});

app.delete('/api/questions/:id', (req, res) => {
  const idx = questions.findIndex(q => q.id === parseInt(req.params.id));
  if (idx >= 0) questions.splice(idx, 1);
  res.json({ success: true });
});

// ============ EXAM ATTEMPT ENDPOINTS ============

app.post('/api/exam/start', (req, res) => {
  const { examId } = req.body;
  if (!req.session.user) return res.status(401).json({ success: false, error: 'Not authenticated' });
  
  const exam = exams.find(e => e.id === examId);
  attemptIdCounter++;
  const attempt = {
    id: attemptIdCounter,
    attemptId: `ATT2026${String(attemptIdCounter).padStart(4, '0')}`,
    examId, studentId: req.session.user.id, studentUserId: req.session.user.userId,
    studentName: req.session.user.fullName,
    examTitle: exam?.title || 'Exam',
    status: 'IN_PROGRESS', totalScore: 0, maxScore: 0, percentage: 0,
    riskScore: 0, 
    latestActivity: 'Started Exam',
    proctoringEnabled: exam?.proctoringEnabled || false,
    proctoringStatus: exam?.proctoringEnabled ? 'SECURE' : 'NOT_PROCTORED',
    startedAt: new Date().toISOString()
  };
  attempts.push(attempt);
  studentAnswers[attempt.id] = {};
  console.log(`🚀 Exam started: ${attempt.examTitle} by ${req.session.user.fullName}`);
  res.json({ success: true, data: { attemptId: attempt.id, attempt } });
});

app.post('/api/exam/saveAnswer', (req, res) => {
  const { attemptId, questionId, answer } = req.body;
  if (!studentAnswers[attemptId]) studentAnswers[attemptId] = {};
  studentAnswers[attemptId][questionId] = answer;
  res.json({ success: true });
});

app.post('/api/exam/submit', (req, res) => {
  const { attemptId } = req.body;
  const attempt = attempts.find(a => a.id === attemptId);
  if (!attempt) return res.json({ success: false, error: 'Attempt not found' });

  // Auto-score
  const answers = studentAnswers[attemptId] || {};
  const examQIds = examQuestions[attempt.examId] || questions.slice(0, 5).map(q => q.id);
  let totalScore = 0;
  let maxScore = 0;

  examQIds.forEach(qId => {
    const q = questions.find(qu => qu.id === qId);
    if (q) {
      maxScore += q.marks;
      if (answers[qId] === q.correctAnswer) totalScore += q.marks;
    }
  });

  attempt.status = 'SUBMITTED';
  attempt.totalScore = totalScore;
  attempt.maxScore = maxScore || 20;
  attempt.percentage = maxScore > 0 ? (totalScore / maxScore * 100) : 0;
  attempt.submittedAt = new Date().toISOString();
  
  // Calculate integrity score (100 - riskScore, min 0)
  attempt.integrityScore = Math.max(0, 100 - (attempt.riskScore || 0));

  console.log(`✅ Exam submitted: ${attempt.examTitle} — Score: ${totalScore}/${maxScore} (${attempt.percentage.toFixed(1)}%)`);
  res.json({ success: true, data: attempt });
});

app.get('/api/exam/result', (req, res) => {
  const attemptId = parseInt(req.query.attemptId);
  const attempt = attempts.find(a => a.id === attemptId);
  if (!attempt) return res.json({ success: false, error: 'Attempt not found' });

  const answers = studentAnswers[attemptId] || {};
  const examQIds = examQuestions[attempt.examId] || questions.slice(0, 5).map(q => q.id);
  const answerDetails = examQIds.map(qId => {
    const q = questions.find(qu => qu.id === qId);
    if (!q) return null;
    const selected = answers[qId] || null;
    return {
      questionId: qId, questionText: q.questionText,
      selectedAnswer: selected, correctAnswer: q.correctAnswer,
      isCorrect: selected === q.correctAnswer,
      marksAwarded: selected === q.correctAnswer ? q.marks : 0,
      marks: q.marks
    };
  }).filter(Boolean);

  res.json({ success: true, data: { attempt, answers: { answers: answerDetails } } });
});

app.get('/api/exam/myAttempts', (req, res) => {
  if (!req.session.user) return res.status(401).json({ success: false, error: 'Not authenticated' });
  const mine = attempts.filter(a => a.studentId === req.session.user.id);
  res.json({ success: true, data: mine });
});

app.get('/api/exam/attempts', (req, res) => {
  const examId = parseInt(req.query.examId);
  res.json({ success: true, data: attempts.filter(a => a.examId === examId) });
});

app.get('/api/exam/allAttempts', (req, res) => {
  res.json({ success: true, data: attempts });
});

app.get('/api/exam/flagged', (req, res) => {
  const flagged = attempts.filter(a => a.riskScore >= 20);
  res.json({ success: true, data: flagged });
});

app.get('/api/exam/answers', (req, res) => {
  const attemptId = parseInt(req.query.attemptId);
  res.json({ success: true, data: studentAnswers[attemptId] || {} });
});

// ============ PROCTORING ENDPOINTS ============

app.post('/api/proctoring/logEvent', (req, res) => {
  const { attemptId, eventType, eventDescription, severity, riskPoints, why, how, which } = req.body;
  proctoringLogs.push({
    id: genId(), attemptId, eventType, eventDescription,
    severity: severity || 'LOW', riskPoints: riskPoints || 0,
    timestamp: new Date().toISOString(),
    why: why || 'Standard rule violation',
    how: how || 'Pattern detected via browser sensors/ML',
    which: which || 'General Proctoring Rule'
  });
  // Update attempt risk score
  const attempt = attempts.find(a => a.id === attemptId);
  if (attempt) {
    attempt.latestActivity = eventDescription;
    attempt.riskScore = (attempt.riskScore || 0) + (riskPoints || 0);
    if (attempt.riskScore >= 50) attempt.proctoringStatus = 'HIGH_RISK';
    else if (attempt.riskScore >= 20) attempt.proctoringStatus = 'SUSPICIOUS';
    else if (attempt.proctoringEnabled) attempt.proctoringStatus = 'SECURE';
    else attempt.proctoringStatus = 'NOT_PROCTORED';
  }
  res.json({ success: true });
});

app.post('/api/proctoring/verifyFace', (req, res) => {
  res.json({ success: true, data: { verified: true, confidence: 0.95 } });
});

app.post('/api/proctoring/saveFaceTemplate', (req, res) => {
  // Obsolete for this flow, but keeping stub
  res.json({ success: true });
});

app.get('/api/proctoring/faceTemplate', (req, res) => {
  if (!req.session.user) return res.status(401).json({ success: false });
  const studentId = req.session.user.id;
  const template = faceTemplates[studentId];
  if (template) {
    res.json({ success: true, data: template });
  } else {
    res.json({ success: true, data: null });
  }
});

app.get('/api/proctoring/report', (req, res) => {
  const attemptId = parseInt(req.query.attemptId);
  const attempt = attempts.find(a => a.id === attemptId);
  const logs = proctoringLogs.filter(l => l.attemptId === attemptId);

  // Build event summary
  const summary = {};
  logs.forEach(l => {
    if (!summary[l.eventType]) summary[l.eventType] = { eventType: l.eventType, count: 0, totalRiskPoints: 0 };
    summary[l.eventType].count++;
    summary[l.eventType].totalRiskPoints += l.riskPoints;
  });

  res.json({
    success: true,
    data: { attempt: attempt || null, logs, eventSummary: Object.values(summary) }
  });
});

app.post('/api/proctoring/updateRisk', (req, res) => {
  const { attemptId, riskScore } = req.body;
  const attempt = attempts.find(a => a.id === attemptId);
  if (attempt) {
    attempt.riskScore = riskScore;
    if (riskScore >= 50) attempt.proctoringStatus = 'HIGH_RISK';
    else if (riskScore >= 20) attempt.proctoringStatus = 'SUSPICIOUS';
    else if (attempt.proctoringEnabled) attempt.proctoringStatus = 'SECURE';
    else attempt.proctoringStatus = 'NOT_PROCTORED';
  }
  res.json({ success: true });
});

// ============ ADMIN ENDPOINTS ============

app.get('/api/admin/dashboard', (req, res) => {
  res.json({
    success: true,
    data: {
      totalStudents: users.filter(u => u.role === 'STUDENT').length,
      totalFaculty: users.filter(u => u.role === 'FACULTY').length,
      totalExams: exams.length,
      totalQuestions: questions.length,
      totalAttempts: attempts.length,
      flaggedAttempts: attempts.filter(a => a.riskScore >= 20).length
    }
  });
});

app.get('/api/admin/students', (req, res) => {
  const students = users.filter(u => u.role === 'STUDENT').map(({ password, ...rest }) => rest);
  res.json({ success: true, data: students });
});

app.get('/api/admin/faculty', (req, res) => {
  const faculty = users.filter(u => u.role === 'FACULTY').map(({ password, ...rest }) => rest);
  res.json({ success: true, data: faculty });
});

app.post('/api/admin/toggleUser/:id', (req, res) => {
  const user = users.find(u => u.id === parseInt(req.params.id));
  if (user) {
    user.active = req.body.active !== undefined ? req.body.active : !user.active;
    console.log(`👤 User ${user.fullName} ${user.active ? 'activated' : 'deactivated'}`);
  }
  res.json({ success: true });
});

app.post('/api/admin/uploadStudentFace', (req, res) => {
  const { studentId, faceImageData, faceDescriptor } = req.body;
  if (!studentId || !faceDescriptor) return res.json({ success: false, error: 'Missing data' });
  
  // Store it (studentId here is the internal ID because frontend lists students with u.id)
  faceTemplates[studentId] = { faceImageData, faceDescriptor };
  console.log(`📸 Face reference securely stored for student ID: ${studentId}`);
  
  res.json({ success: true, message: 'Face securely stored.' });
});

// ============ START SERVER ============

app.listen(PORT, () => {
  console.log('');
  console.log('╔══════════════════════════════════════════════════════╗');
  console.log('║   🛡️  ExamProctor AI — Mock Backend Server          ║');
  console.log('╠══════════════════════════════════════════════════════╣');
  console.log(`║   Server running on: http://localhost:${PORT}           ║`);
  console.log('║                                                      ║');
  console.log('║   Demo Credentials:                                  ║');
  console.log('║   Admin:   admin@examproctor.com / admin123          ║');
  console.log('║   Faculty: rajesh@examproctor.com / faculty123       ║');
  console.log('║   Student: ananya@examproctor.com / student123       ║');
  console.log('╚══════════════════════════════════════════════════════╝');
  console.log('');
});
