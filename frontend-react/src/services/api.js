import axios from 'axios';

const API_BASE = '/api';

const api = axios.create({
  baseURL: API_BASE,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' }
});

// Auth APIs
export const authAPI = {
  registerStudent: (data) => api.post('/auth/registerStudent', data),
  registerFaculty: (data) => api.post('/auth/registerFaculty', data),
  login: (data) => api.post('/auth/login', data),
  logout: () => api.post('/auth/logout'),
  getMe: () => api.get('/auth/me'),
};

// Exam APIs
export const examAPI = {
  getAll: () => api.get('/exams'),
  getById: (id) => api.get(`/exams/${id}`),
  create: (data) => api.post('/exams/create', data),
  assignQuestions: (data) => api.post('/exams/assignQuestions', data),
  publish: (id) => api.post(`/exams/publish/${id}`),
  getSubjects: () => api.get('/exams/subjects'),
  getTopics: (subjectId) => api.get(`/exams/topics/${subjectId}`),
};

// Question APIs
export const questionAPI = {
  getAll: () => api.get('/questions/all'),
  getByExam: (examId) => api.get(`/questions/byExam?examId=${examId}`),
  getByTopic: (topicId) => api.get(`/questions/byTopic?topicId=${topicId}`),
  getBySubject: (subjectId) => api.get(`/questions/bySubject?subjectId=${subjectId}`),
  create: (data) => api.post('/questions/create', data),
  delete: (id) => api.delete(`/questions/${id}`),
};

// Exam Attempt APIs
export const attemptAPI = {
  start: (data) => api.post('/exam/start', data),
  saveAnswer: (data) => api.post('/exam/saveAnswer', data),
  submit: (data) => api.post('/exam/submit', data),
  getResult: (attemptId) => api.get(`/exam/result?attemptId=${attemptId}`),
  getMyAttempts: () => api.get('/exam/myAttempts'),
  getByExam: (examId) => api.get(`/exam/attempts?examId=${examId}`),
  getAllAttempts: () => api.get('/exam/allAttempts'),
  getFlagged: () => api.get('/exam/flagged'),
  getAnswers: (attemptId) => api.get(`/exam/answers?attemptId=${attemptId}`),
};

// Proctoring APIs
export const proctoringAPI = {
  logEvent: (data) => api.post('/proctoring/logEvent', data),
  verifyFace: (data) => api.post('/proctoring/verifyFace', data),
  saveFaceTemplate: (data) => api.post('/proctoring/saveFaceTemplate', data),
  getReport: (attemptId) => api.get(`/proctoring/report?attemptId=${attemptId}`),
  getFaceTemplate: () => api.get('/proctoring/faceTemplate'),
  updateRisk: (data) => api.post('/proctoring/updateRisk', data),
};

// Admin APIs
export const adminAPI = {
  getStudents: () => api.get('/admin/students'),
  getFaculty: () => api.get('/admin/faculty'),
  getDashboard: () => api.get('/admin/dashboard'),
  toggleUser: (id, active) => api.post(`/admin/toggleUser/${id}`, { active }),
  uploadStudentFace: (data) => api.post('/admin/uploadStudentFace', data),
};

export default api;
