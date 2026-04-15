import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { examAPI, questionAPI, attemptAPI, proctoringAPI } from '../services/api';
import * as tf from '@tensorflow/tfjs';
import * as blazeface from '@tensorflow-models/blazeface';
import * as cocoSsd from '@tensorflow-models/coco-ssd';

export default function ExamPage() {
  const { examId } = useParams();
  const navigate = useNavigate();
  const videoRef = useRef(null);
  const canvasRef = useRef(null);       // visible canvas for face overlay
  const offscreenRef = useRef(null);    // hidden canvas for object detection (unmirrored)
  const streamRef = useRef(null);
  const audioContextRef = useRef(null);
  const analyserRef = useRef(null);
  const timerRef = useRef(null);
  const questionStartTimeRef = useRef(Date.now());
  const fastAnswerCountRef = useRef(0);

  const [exam, setExam] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState({});
  const [attemptId, setAttemptId] = useState(null);
  const [timeLeft, setTimeLeft] = useState(0);
  const [submitted, setSubmitted] = useState(false);

  // Proctoring state
  const [cameraOn, setCameraOn] = useState(false);
  const [micOn, setMicOn] = useState(false);
  const [faceDetected, setFaceDetected] = useState(true);
  const [faceCount, setFaceCount] = useState(1);
  const [headDirection, setHeadDirection] = useState('Center');
  const [fullscreenActive, setFullscreenActive] = useState(false);
  const [tabFocused, setTabFocused] = useState(true);
  const [isSecure, setIsSecure] = useState(true);
  const [riskScore, setRiskScore] = useState(0);
  const [warningCount, setWarningCount] = useState(0);

  // Toast notifications
  const [toasts, setToasts] = useState([]);

  const [terminationCountdown, setTerminationCountdown] = useState(null);
  const [terminationReason, setTerminationReason] = useState('');
  const terminationTimeoutRef = useRef(null);
  const countdownIntervalRef = useRef(null);

  const riskRef = useRef(0);
  const attemptIdRef = useRef(null);
  const submittedRef = useRef(false);

  // ============ TOAST SYSTEM ============
  const addToast = useCallback((msg, severity = 'WARNING') => {
    const id = Date.now() + Math.random();
    setToasts(prev => [...prev.slice(-2), { id, msg, severity }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 5000);
  }, []);

  // ============ TERMINATION SEQUENCE (5 SEC STRICT) ============
  const startTerminationSequence = useCallback((reason) => {
    if (submittedRef.current) return;
    setTerminationReason(reason);
    setTerminationCountdown(5); // 5 sec countdown

    if (terminationTimeoutRef.current) clearTimeout(terminationTimeoutRef.current);
    if (countdownIntervalRef.current) clearInterval(countdownIntervalRef.current);

    terminationTimeoutRef.current = setTimeout(() => {
      handleSubmit(true);
    }, 5000);

    countdownIntervalRef.current = setInterval(() => {
      setTerminationCountdown(prev => {
        if (prev <= 1) { clearInterval(countdownIntervalRef.current); return 0; }
        return prev - 1;
      });
    }, 1000);
  }, []);

  // ============ LOAD EXAM DATA ============
  useEffect(() => {
    const loadExam = async () => {
      try {
        const [examRes, qRes] = await Promise.all([
          examAPI.getById(examId),
          questionAPI.getByExam(examId)
        ]);
        if (examRes.data.success) {
          setExam(examRes.data.data);
          setTimeLeft(examRes.data.data.durationMinutes * 60);
        }
        if (qRes.data.success) setQuestions(qRes.data.data);
        const startRes = await attemptAPI.start({ examId: parseInt(examId), faceVerified: false });
        if (startRes.data.success) {
          const id = startRes.data.data.attemptId || startRes.data.data.attempt?.id;
          setAttemptId(id);
          attemptIdRef.current = id;
        }
      } catch (err) { console.error('Failed to load exam:', err); }
    };
    loadExam();
  }, [examId]);

  // ============ TIMER ============
  useEffect(() => {
    if (timeLeft <= 0 || submitted) return;
    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) { clearInterval(timerRef.current); handleSubmit(true); return 0; }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [timeLeft > 0 && !submitted]);

  // Track question start time
  useEffect(() => {
    questionStartTimeRef.current = Date.now();
  }, [currentQ]);

  // ============ WEBCAM + MICROPHONE ============
  useEffect(() => {
    const setupMedia = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        streamRef.current = stream;
        if (videoRef.current) { videoRef.current.srcObject = stream; }
        setCameraOn(true);
        setMicOn(true);
        setupAudioMonitor(stream);
        startFaceAndObjectDetection();
      } catch (err) {
        console.warn('Media error:', err);
        setCameraOn(false);
        setMicOn(false);
        setFaceDetected(true);
      }
    };
    setupMedia();
    return () => {
      if (streamRef.current) streamRef.current.getTracks().forEach(t => t.stop());
    };
  }, []);

  // ============ AUDIO MONITORING ============
  const setupAudioMonitor = (stream) => {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const analyser = ctx.createAnalyser();
      const source = ctx.createMediaStreamSource(stream);
      analyser.fftSize = 512;
      source.connect(analyser);
      audioContextRef.current = ctx;
      analyserRef.current = analyser;
      const dataArray = new Uint8Array(analyser.frequencyBinCount);
      let voiceAlertCooldown = 0;
      let voiceFrames = 0;
      
      const checkAudio = () => {
        if (!analyserRef.current || submittedRef.current) return;
        analyserRef.current.getByteFrequencyData(dataArray);
        const voiceBins = dataArray.slice(2, 20);
        const voiceAvg = voiceBins.reduce((a, b) => a + b, 0) / voiceBins.length;
        const lowBins = dataArray.slice(0, 2);
        const lowAvg = lowBins.reduce((a, b) => a + b, 0) / lowBins.length;
        
        // ACCURATE SENSITIVITY: Ensure it is actually loud continuous voice
        if (voiceAvg > 85 && voiceAvg > lowAvg * 1.5) {
          voiceFrames++;
          if (voiceFrames >= 15 && voiceAlertCooldown <= 0) {
            logViolation('VOICE_DETECTED', 'Noise detected', 'LOW', 5);
            addToast('Please maintain silence during the exam.', 'WARNING');
            voiceAlertCooldown = 200; 
            voiceFrames = 0;
          }
        } else {
          voiceFrames = 0;
        }
        voiceAlertCooldown--;
        requestAnimationFrame(checkAudio);
      };
      checkAudio();
    } catch (err) { console.error('Audio setup error:', err); }
  };

  // ============ FACE + OBJECT DETECTION ============
  const startFaceAndObjectDetection = async () => {
    let faceModel = null;
    let objectModel = null;

    try {
      await tf.ready();
      [faceModel, objectModel] = await Promise.all([
        blazeface.load(),
        cocoSsd.load()
      ]);
    } catch (e) {
      console.warn('Could not load ML models:', e);
    }

    const offscreen = document.createElement('canvas');
    offscreenRef.current = offscreen;

    let headMoveCooldown = 0;
    let noFaceCooldown = 0;
    let multiFaceCooldown = 0;
    let objectCooldown = 0;

    let noFaceFrames = 0;
    let multiFaceFrames = 0;
    let headMoveFrames = 0;
    let objectFrames = 0;

    const runDetection = async () => {
      if (submittedRef.current) return;
      const video = videoRef.current;
      if (!video || video.readyState < video.HAVE_ENOUGH_DATA) {
        setTimeout(runDetection, 600);
        return;
      }

      try {
        // 1. FACE DETECTION (BlazeFace)
        if (faceModel) {
          const faces = await faceModel.estimateFaces(video, false);
          const count = faces.length;
          setFaceCount(count);
          const facePresent = count > 0;
          setFaceDetected(facePresent);

          if (!facePresent) {
            noFaceFrames++;
            if (noFaceFrames >= 3 && noFaceCooldown <= 0) {
              logViolation('NO_FACE', 'No Face Detected', 'HIGH', 15);
              addToast('Face not detected! Please look at the camera.', 'HIGH');
              noFaceCooldown = 20;
            }
            noFaceCooldown--;
          } else {
            noFaceFrames = 0;
            if (count > 1) {
              multiFaceFrames++;
              if (multiFaceFrames >= 3 && multiFaceCooldown <= 0) {
                logViolation('MULTIPLE_FACES', 'Multiple faces detected', 'HIGH', 25);
                addToast('Multiple faces detected! Only you should be visible.', 'HIGH');
                multiFaceCooldown = 20;
              }
              multiFaceCooldown--;
            } else {
              multiFaceFrames = 0;
              // SINGLE FACE -> Head Movement Check
              const face = faces[0];
              const tlX = face.topLeft[0];
              const tlY = face.topLeft[1];
              const brX = face.bottomRight[0];
              const brY = face.bottomRight[1];
              const fw = brX - tlX;
              const fh = brY - tlY;
              const fcX = tlX + fw / 2;
              const fcY = tlY + fh / 2;
              const landmarks = face.landmarks; 
              
              if (landmarks && landmarks.length >= 4) {
                const nose = landmarks[2];
                const devX = (nose[0] - fcX) / (fw / 2);
                const devY = (nose[1] - fcY) / (fh / 2);

                // MODERATE SENSITIVITY: 35% threshold to ensure warning only happens on obvious turn
                const LOOK_THRESHOLD = 0.35;

                if (Math.abs(devX) > LOOK_THRESHOLD || Math.abs(devY) > LOOK_THRESHOLD) {
                  headMoveFrames++;
                  if (headMoveFrames >= 3 && headMoveCooldown <= 0) {
                    const dir = Math.abs(devX) > Math.abs(devY) ? (devX > 0 ? 'Right' : 'Left') : (devY > 0 ? 'Down' : 'Up');
                    setHeadDirection(dir);
                    logViolation('HEAD_MOVEMENT', `Suspicious head movement (${dir})`, 'LOW', 5);
                    addToast(`Suspicious head movement detected. Please face forward.`, 'WARNING');
                    headMoveCooldown = 15; 
                  }
                  headMoveCooldown--;
                } else {
                  headMoveFrames = 0;
                  if (Math.abs(devX) <= 0.15 && Math.abs(devY) <= 0.15) {
                    setHeadDirection('Center');
                  }
                }
              }
            }
          }
        }

        // 2. OBJECT DETECTION (COCO-SSD on unmirrored offscreen canvas)
        if (objectModel && video && video.videoWidth > 0) {
          offscreen.width = video.videoWidth;
          offscreen.height = video.videoHeight;
          const ctx2d = offscreen.getContext('2d');
          ctx2d.drawImage(video, 0, 0, offscreen.width, offscreen.height);

          const predictions = await objectModel.detect(offscreen);
          console.log("ExamProctor AI Object Detections:", predictions); // Debug output
          const suspicious = predictions.filter(p =>
            ['cell phone', 'book', 'laptop', 'tablet', 'remote', 'mouse', 'keyboard'].includes(p.class) && p.score > 0.28
          );

          if (suspicious.length > 0) {
            objectFrames++;
            if (objectFrames >= 3 && objectCooldown <= 0) {
              const item = suspicious[0];
              logViolation('SUSPICIOUS_OBJECT', `Prohibited item: ${item.class}`, 'HIGH', 30);
              addToast(`Prohibited item (${item.class}) detected!`, 'HIGH');
              objectCooldown = 30;
            }
          } else {
            objectFrames = 0;
          }
          objectCooldown--;
        }
      } catch (e) {
        console.error('Detection error:', e);
      }
      setTimeout(runDetection, 300);
    };
    setTimeout(runDetection, 1500);
  };

  // ============ SUSPICIOUS ANSWER ============
  const checkSuspiciousAnswer = useCallback((questionIndex) => {
    const timeSpent = (Date.now() - questionStartTimeRef.current) / 1000;
    const isLate = questionIndex >= Math.floor((questions.length || 10) * 0.4);
    if (timeSpent < 3 && isLate) {
      fastAnswerCountRef.current += 1;
      if (fastAnswerCountRef.current >= 3) {
        logViolation('SUSPICIOUS_ANSWER', `Fast answer Q${questionIndex + 1}`, 'LOW', 5);
      }
    } else {
      fastAnswerCountRef.current = Math.max(0, fastAnswerCountRef.current - 1);
    }
  }, [questions.length]);

  // ============ TAB SWITCHING ============
  useEffect(() => {
    const handleVisibility = () => {
      const hidden = document.hidden;
      if (hidden && !submittedRef.current) {
        logViolation('TAB_SWITCH', 'Student switched tabs', 'HIGH', 15);
        startTerminationSequence('Leaving the exam window is strictly prohibited. Your exam is being terminated.');
      }
    };
    const handleBlur = () => {
      if (!submittedRef.current) {
        logViolation('FOCUS_LOST', 'Window focus lost', 'HIGH', 15);
        startTerminationSequence('Leaving the exam window is strictly prohibited. Your exam is being terminated.');
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('blur', handleBlur);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('blur', handleBlur);
    };
  }, [startTerminationSequence]);

  // ============ FULLSCREEN ============
  useEffect(() => {
    const enterFullscreen = async () => {
      try { await document.documentElement.requestFullscreen(); setFullscreenActive(true); }
      catch (err) { console.warn('Fullscreen not available:', err); }
    };
    enterFullscreen();
    const handleFullscreenChange = () => {
      const isFS = !!document.fullscreenElement;
      setFullscreenActive(isFS);
      if (!isFS && !submittedRef.current) {
        logViolation('FULLSCREEN_EXIT', 'Exited fullscreen mode', 'HIGH', 15);
        startTerminationSequence('Exiting fullscreen is not allowed. Your exam is being terminated.');
      }
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, [startTerminationSequence]);

  // ============ KEYBOARD SHORTCUT BLOCKING ============
  useEffect(() => {
    const handleKeyDown = (e) => {
      const blocked = [
        { ctrl: true, key: 'c' }, { ctrl: true, key: 'v' }, { ctrl: true, key: 'p' },
        { ctrl: true, key: 's' }, { ctrl: true, key: 'u' }, { ctrl: true, key: 'a' },
        { ctrl: true, key: 'x' }, { key: 'PrintScreen' }, { key: 'F12' }
      ];
      const isBlocked = blocked.some(b => 
        (b.ctrl ? (e.ctrlKey || e.metaKey) : true) && e.key.toLowerCase() === b.key.toLowerCase()
      );
      if (isBlocked) {
        e.preventDefault(); e.stopPropagation();
        logViolation('SHORTCUT_VIOLATION', 'Unauthorized key', 'MEDIUM', 10);
        addToast('Keyboard shortcuts are disabled.', 'WARNING');
      }
    };
    const handleContextMenu = (e) => { e.preventDefault(); };
    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('contextmenu', handleContextMenu);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('contextmenu', handleContextMenu);
    };
  }, []);

  // ============ LOG VIOLATION ============
  const logViolation = useCallback((eventType, desc, severity, points) => {
    if (!attemptIdRef.current || submittedRef.current) return;
    riskRef.current += points;
    setRiskScore(riskRef.current);
    setWarningCount(prev => {
      const newCount = prev + 1;
      if (newCount >= 10) startTerminationSequence('Maximum warning limit reached.');
      return newCount;
    });
    proctoringAPI.logEvent({ attemptId: attemptIdRef.current, eventType, eventDescription: desc, severity, riskPoints: points }).catch(() => { });
  }, [startTerminationSequence]);

  // ============ ANSWER & SUBMIT ============
  const selectAnswer = (questionId, answer) => {
    checkSuspiciousAnswer(currentQ);
    setAnswers(prev => ({ ...prev, [questionId]: answer }));
    if (attemptIdRef.current) {
      attemptAPI.saveAnswer({ attemptId: attemptIdRef.current, questionId, answer }).catch(() => { });
    }
  };

  const handleSubmit = async (auto = false) => {
    if (submittedRef.current) return;
    if (!auto && !window.confirm('Are you sure you want to submit the exam?')) return;
    submittedRef.current = true;
    setSubmitted(true);
    clearInterval(timerRef.current);
    if (document.fullscreenElement) document.exitFullscreen?.();
    if (streamRef.current) streamRef.current.getTracks().forEach(t => t.stop());
    try {
      if (attemptIdRef.current) {
        await attemptAPI.submit({ attemptId: attemptIdRef.current });
        await proctoringAPI.updateRisk({ attemptId: attemptIdRef.current, riskScore: riskRef.current });
      }
      navigate(`/student/result/${attemptIdRef.current}`);
    } catch (err) { navigate('/student/dashboard'); }
  };

  const formatTime = (s) => {
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const sec = s % 60;
    return `${h > 0 ? h + ':' : ''}${m.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`;
  };

  if (!exam || questions.length === 0) return <div className="nptel-loading">Starting Exam / Checking ML Models...</div>;

  const q = questions[currentQ];
  const answeredCount = Object.keys(answers).length;

  return (
    <div className="nptel-exam">
      {/* Toast Notifications */}
      <div className="nptel-toast-container">
        {toasts.map(toast => (
          <div key={toast.id} className={`nptel-toast nptel-toast-${toast.severity.toLowerCase()}`}>
            {toast.msg}
          </div>
        ))}
      </div>

      {/* Termination Lockout */}
      {terminationCountdown !== null && !submitted && (
        <div className="nptel-termination-overlay">
          <div className="nptel-termination-box">
            <h2>SECURITY VIOLATION LOGGED</h2>
            <p>{terminationReason}</p>
            <div className="nptel-countdown-bold">Autosubmitting in {terminationCountdown} seconds</div>
          </div>
        </div>
      )}

      {/* Top Navbar */}
      <div className="nptel-header" style={{ padding: '15px 30px' }}>
        <div className="nptel-header-left">
          <span className="nptel-logo" style={{ fontSize: '1.4rem' }}>🛡️ ExamProctor AI</span>
        </div>
        <div className="nptel-header-center" style={{ fontWeight: '700', fontSize: '1.3rem', textAlign: 'center', flex: 1, padding: '0 20px' }}>
          {exam.title} <span style={{ opacity: 0.8, fontSize: '1.1rem', fontWeight: 'normal' }}>— {exam.subjectName}</span>
        </div>
        <div className="nptel-header-right" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ fontSize: '1.1rem', fontWeight: '600' }}>Time Left:</span>
          <div style={{ background: timeLeft < 300 ? '#dc3545' : '#10b981', color: '#fff', padding: '6px 14px', borderRadius: '8px', fontSize: '1.3rem', fontWeight: '800', fontVariantNumeric: 'tabular-nums', letterSpacing: '1px', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}>
            ⏱️ {formatTime(timeLeft)}
          </div>
        </div>
      </div>

      <div className="nptel-main-layout">
        {/* Left Side: Question Area */}
        <div className="nptel-question-area" style={{ position: 'relative' }}>
          {/* Horizontal Webcam placed at the top of the question area */}
          <div className="nptel-horizontal-webcam" style={{ position: 'absolute', top: 10, right: 10, width: 220, border: '2px solid #ccc', borderRadius: 4, overflow: 'hidden', background: '#000', zIndex: 10 }}>
            <video ref={videoRef} autoPlay muted playsInline 
              style={{ transform: 'scaleX(-1)', width: '100%', display: 'block', height: 120, objectFit: 'cover' }}
              onLoadedMetadata={e => { e.target.width = e.target.videoWidth; e.target.height = e.target.videoHeight; }}
            />
            <div style={{ position: 'absolute', bottom: 2, left: 4, fontSize: '0.65rem', background: 'rgba(0,0,0,0.6)', color: '#fff', padding: '2px 4px', borderRadius: 2 }}>
              {faceDetected ? 'Live' : 'NO CAMERA'}
            </div>
            <canvas ref={canvasRef} style={{ display: 'none' }} />
          </div>

          <div className="nptel-question-header" style={{ paddingRight: 240 }}>
            <span className="nptel-q-number">Question {currentQ + 1}</span>
          </div>
          <div className="nptel-q-content">
            {q?.questionText}
          </div>
          
          <div className="nptel-options">
            {['A', 'B', 'C', 'D'].map(opt => {
              const optText = opt === 'A' ? q?.optionA : opt === 'B' ? q?.optionB : opt === 'C' ? q?.optionC : q?.optionD;
              const isSelected = answers[q?.id] === opt;
              return (
                <label key={opt} className="nptel-option-label">
                  <input 
                    type="radio" 
                    name={`q-${q?.id}`} 
                    checked={isSelected}
                    onChange={() => selectAnswer(q?.id, opt)}
                  />
                  <span>{optText}</span>
                </label>
              );
            })}
          </div>

          <div className="nptel-q-actions">
            <button className="nptel-btn-outline" onClick={() => setCurrentQ(Math.max(0, currentQ - 1))} disabled={currentQ === 0}>Previous</button>
            <button className="nptel-btn-solid" onClick={() => setCurrentQ(Math.min(questions.length - 1, currentQ + 1))} disabled={currentQ === questions.length - 1}>Next</button>
          </div>
        </div>

        {/* Right Side: Sidebar */}
        <div className="nptel-sidebar">
          {/* Quick Summary */}
          <div className="nptel-sidebar-section">
            <div style={{ fontSize: '0.8rem', fontWeight: 600, color: '#444', marginBottom: 8, paddingBottom: 4, borderBottom: '1px solid #ccc' }}>
              Exam Summary
            </div>
            <div className="nptel-stats-row">
              <div className="nptel-stat-box">
                <span className="nptel-stat-num">{answeredCount}</span>
                <span>Answered</span>
              </div>
              <div className="nptel-stat-box">
                <span className="nptel-stat-num">{questions.length - answeredCount}</span>
                <span>Not Visited</span>
              </div>
            </div>
          </div>

          {/* Palette */}
          <div className="nptel-sidebar-section">
            <div style={{ fontSize: '0.8rem', fontWeight: 600, color: '#444', marginBottom: 8, paddingBottom: 4, borderBottom: '1px solid #ccc' }}>
              Question Palette
            </div>
            <div className="nptel-palette-grid">
              {questions.map((question, i) => {
                const answered = answers[question.id] !== undefined;
                return (
                  <button 
                    key={i} 
                    className={`nptel-palette-btn ${answered ? 'answered' : 'not-visited'} ${i === currentQ ? 'current' : ''}`}
                    onClick={() => setCurrentQ(i)}
                  >
                    {i + 1}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Submit Button */}
          <div style={{ position: 'sticky', bottom: '-15px', background: '#fff', paddingTop: '1rem', paddingBottom: '15px', marginTop: 'auto', zIndex: 10 }}>
            <button className="nptel-btn-submit" onClick={() => handleSubmit(false)}>Submit Final Exam</button>
          </div>
        </div>
      </div>
    </div>
  );
}
