import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Heart,
  BookOpen,
  Users,
  MessageSquare,
  Calendar as CalendarIcon,
  Shield,
  Wifi,
  WifiOff,
  CloudLightning,
  Plus,
  Compass,
  GraduationCap,
  Sparkles,
  FileText,
  Settings,
  Image as ImageIcon,
  PenTool,
  Award,
  BookMarked,
  Info,
  ChevronRight,
  User,
  ArrowLeft,
  CheckCircle,
  Clock,
  LogOut,
  HelpCircle,
  Lock,
  Flag,
  RefreshCw
} from 'lucide-react';

import {
  UserRole,
  Student,
  Class,
  Story,
  Message,
  SchoolEvent,
  PortfolioItem,
  SyncQueueItem,
  PointFeedback,
  StoryComment
} from './types';

import {
  INITIAL_CLASSES,
  INITIAL_STUDENTS,
  INITIAL_STORIES,
  INITIAL_MESSAGES,
  INITIAL_EVENTS,
  INITIAL_PORTFOLIOS
} from './data/mockData';

import { SVGMonster, MONSTER_COLORS, EYE_OPTIONS, MOUTH_OPTIONS, HORN_OPTIONS, ACCESSORY_OPTIONS } from './components/SVGMonster';
import { PrivacyCenter } from './components/PrivacyCenter';
import { LMSIntegration } from './components/LMSIntegration';
import { SELCharts } from './components/SELCharts';
import { KitFerramentas } from './components/KitFerramentas';
import { FeedStories } from './components/FeedStories';
import { ChatConversas } from './components/ChatConversas';

export default function App() {
  // --- OFFLINE-FIRST & SYSTEM STATE ---
  const [isOnline, setIsOnline] = useState<boolean>(true);
  const [syncQueue, setSyncQueue] = useState<SyncQueueItem[]>([]);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [userRole, setUserRole] = useState<UserRole>('landing');
  const [currentClassId, setCurrentClassId] = useState<string>('class_ramos_1');

  // Load persistence states or mock fallback
  const [students, setStudents] = useState<Student[]>(() => {
    const saved = localStorage.getItem('dojo_students');
    return saved ? JSON.parse(saved) : INITIAL_STUDENTS;
  });

  const [classes, setClasses] = useState<Class[]>(() => {
    const saved = localStorage.getItem('dojo_classes');
    return saved ? JSON.parse(saved) : INITIAL_CLASSES;
  });

  const [stories, setStories] = useState<Story[]>(() => {
    const saved = localStorage.getItem('dojo_stories');
    return saved ? JSON.parse(saved) : INITIAL_STORIES;
  });

  const [messages, setMessages] = useState<Message[]>(() => {
    const saved = localStorage.getItem('dojo_messages');
    return saved ? JSON.parse(saved) : INITIAL_MESSAGES;
  });

  const [events, setEvents] = useState<SchoolEvent[]>(() => {
    const saved = localStorage.getItem('dojo_events');
    return saved ? JSON.parse(saved) : INITIAL_EVENTS;
  });

  const [portfolios, setPortfolios] = useState<PortfolioItem[]>(() => {
    const saved = localStorage.getItem('dojo_portfolios');
    return saved ? JSON.parse(saved) : INITIAL_PORTFOLIOS;
  });

  // UI state toggles
  const [showPrivacy, setShowPrivacy] = useState(false);
  const [showLMS, setShowLMS] = useState(false);
  const [showKitFerramentas, setShowKitFerramentas] = useState(false);
  const [selectedStudentForFeedback, setSelectedStudentForFeedback] = useState<string | 'all' | null>(null);
  const [feedbackSuccessAnim, setFeedbackSuccessAnim] = useState<string | null>(null);

  // Active student selection in Student & Parent dashboards
  const [activeStudentId, setActiveStudentId] = useState<string>('student_1');

  // Teacher active navigation tab
  const [teacherTab, setTeacherTab] = useState<'classroom' | 'stories' | 'messages' | 'calendar' | 'portfolios'>('classroom');

  // Custom drawing pad state (Student Portfolio)
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [brushColor, setBrushColor] = useState('#2196F3');
  const [drawingTitle, setDrawingTitle] = useState('');
  const [drawSaved, setDrawSaved] = useState(false);

  // Global Language
  const [lang, setLang] = useState<'pt' | 'en'>('pt');

  // Trigger LocalStorage save whenever collections update
  useEffect(() => {
    localStorage.setItem('dojo_students', JSON.stringify(students));
  }, [students]);

  useEffect(() => {
    localStorage.setItem('dojo_classes', JSON.stringify(classes));
  }, [classes]);

  useEffect(() => {
    localStorage.setItem('dojo_stories', JSON.stringify(stories));
  }, [stories]);

  useEffect(() => {
    localStorage.setItem('dojo_messages', JSON.stringify(messages));
  }, [messages]);

  useEffect(() => {
    localStorage.setItem('dojo_events', JSON.stringify(events));
  }, [events]);

  useEffect(() => {
    localStorage.setItem('dojo_portfolios', JSON.stringify(portfolios));
  }, [portfolios]);

  // Handle Offline Synchronization Trigger
  const handleToggleOnline = () => {
    const nextState = !isOnline;
    setIsOnline(nextState);

    if (nextState && syncQueue.length > 0) {
      setIsSyncing(true);
      // Process sync queue
      setTimeout(() => {
        setSyncQueue([]);
        setIsSyncing(false);
      }, 1800);
    }
  };

  // Add action to Sync queue if offline, else run immediately
  const handleSyncAction = (action: SyncQueueItem['action'], payload: any, executeNow: () => void) => {
    if (!isOnline) {
      const newItem: SyncQueueItem = {
        id: `sync_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
        action,
        payload,
        timestamp: new Date().toISOString()
      };
      setSyncQueue(prev => [...prev, newItem]);
    }
    executeNow();
  };

  // --- BUSINESS LOGIC ACTIONS ---

  // Award Point
  const handleAwardPoint = (studentId: string | 'all', type: 'positive' | 'improvement', skill: { name: string, emoji: string, points: number }) => {
    const pointsDelta = type === 'positive' ? skill.points : -skill.points;

    const execute = () => {
      // Create point feedback register
      const newFeedbacks: PointFeedback[] = [];
      const timestamp = new Date().toISOString();

      if (studentId === 'all') {
        setStudents(prev =>
          prev.map(s => {
            if (s.classId === currentClassId) {
              const updatedPoints = Math.max(0, s.points + pointsDelta);
              // Calculate level evolution
              const nextLevel = updatedPoints >= 30 ? 3 : updatedPoints >= 15 ? 2 : 1;

              newFeedbacks.push({
                id: `feed_${Date.now()}_${s.id}`,
                studentId: s.id,
                studentName: s.name,
                classId: currentClassId,
                type,
                skillName: skill.name,
                skillEmoji: skill.emoji,
                points: pointsDelta,
                timestamp
              });

              return {
                ...s,
                points: updatedPoints,
                avatar: { ...s.avatar, level: nextLevel }
              };
            }
            return s;
          })
        );
      } else {
        setStudents(prev =>
          prev.map(s => {
            if (s.id === studentId) {
              const updatedPoints = Math.max(0, s.points + pointsDelta);
              const nextLevel = updatedPoints >= 30 ? 3 : updatedPoints >= 15 ? 2 : 1;

              newFeedbacks.push({
                id: `feed_${Date.now()}_${s.id}`,
                studentId: s.id,
                studentName: s.name,
                classId: currentClassId,
                type,
                skillName: skill.name,
                skillEmoji: skill.emoji,
                points: pointsDelta,
                timestamp
              });

              return {
                ...s,
                points: updatedPoints,
                avatar: { ...s.avatar, level: nextLevel }
              };
            }
            return s;
          })
        );
      }

      // Save feedback to localStorage or list (mocked through custom SELCharts loading)
      const existingFeedbacks = JSON.parse(localStorage.getItem('dojo_feedbacks') || '[]');
      localStorage.setItem('dojo_feedbacks', JSON.stringify([...newFeedbacks, ...existingFeedbacks]));

      // Visual feedback success sound/celebration trigger
      setFeedbackSuccessAnim(studentId);
      setTimeout(() => {
        setFeedbackSuccessAnim(null);
        setSelectedStudentForFeedback(null);
      }, 1500);
    };

    handleSyncAction('add_point', { studentId, type, skill, pointsDelta }, execute);
  };

  // Post Class Story
  const handlePostStory = (content: string, image: string | null) => {
    const execute = () => {
      const activeClassObj = classes.find(c => c.id === currentClassId);
      const newStory: Story = {
        id: `story_${Date.now()}`,
        classId: currentClassId,
        className: activeClassObj?.name || 'Nossa Turma',
        teacherName: 'Prof. Ramos',
        content,
        image,
        timestamp: new Date().toISOString(),
        likes: 0,
        comments: []
      };
      setStories(prev => [newStory, ...prev]);
    };

    handleSyncAction('add_story', { content, image, currentClassId }, execute);
  };

  // Add Comment to Story
  const handleAddStoryComment = (storyId: string, commentText: string) => {
    const newComment: StoryComment = {
      id: `comment_${Date.now()}`,
      author: userRole === 'teacher' ? 'Prof. Ramos' : userRole === 'parent' ? 'Sr. Daniel Hubert' : 'Líder Escolar',
      role: userRole === 'teacher' ? 'teacher' : userRole === 'parent' ? 'parent' : 'leader',
      text: commentText,
      timestamp: new Date().toISOString()
    };

    setStories(prev =>
      prev.map(s => {
        if (s.id === storyId) {
          return {
            ...s,
            comments: [...s.comments, newComment]
          };
        }
        return s;
      })
    );
  };

  // Like Story
  const handleLikeStory = (storyId: string) => {
    setStories(prev =>
      prev.map(s => {
        if (s.id === storyId) {
          return {
            ...s,
            likes: s.likes + 1
          };
        }
        return s;
      })
    );
  };

  // Send Message
  const handleSendMessage = (recipientId: string, recipientName: string, content: string) => {
    const execute = () => {
      const senderName = userRole === 'teacher' ? 'Prof. Ramos' : userRole === 'parent' ? 'Família Hubert' : 'Dir. Helena Souza';
      const senderId = userRole === 'teacher' ? 'teacher_1' : userRole === 'parent' ? 'pai.hubert@email.com' : 'leader_1';

      const newMessage: Message = {
        id: `msg_${Date.now()}`,
        senderId,
        senderName,
        senderRole: userRole === 'teacher' ? 'teacher' : userRole === 'parent' ? 'parent' : 'leader',
        recipientId,
        recipientName,
        content,
        timestamp: new Date().toISOString(),
        isRead: false
      };

      setMessages(prev => [...prev, newMessage]);
    };

    handleSyncAction('send_message', { recipientId, recipientName, content }, execute);
  };

  // Save Attendance (Teacher Tool)
  const handleSaveAttendanceLog = (records: Record<string, 'present' | 'absent' | 'late'>) => {
    const execute = () => {
      const attendanceLogs = JSON.parse(localStorage.getItem('dojo_attendance_logs') || '{}');
      const today = new Date().toISOString().split('T')[0];
      attendanceLogs[`${currentClassId}_${today}`] = records;
      localStorage.setItem('dojo_attendance_logs', JSON.stringify(attendanceLogs));
    };

    handleSyncAction('save_attendance', { currentClassId, records }, execute);
  };

  // LMS Import success handler
  const handleLMSImportSuccess = (importedStudents: Student[], className: string) => {
    const newClassId = `class_lms_${Date.now()}`;
    const newClass: Class = {
      id: newClassId,
      name: className,
      teacherId: 'teacher_1',
      teacherName: 'Prof. Ramos',
      studentCount: importedStudents.length,
      parentCount: Math.round(importedStudents.length * 0.75)
    };

    // Update state
    setClasses(prev => [...prev, newClass]);
    // Associate students to classId
    const updatedImported = importedStudents.map(s => ({ ...s, classId: newClassId }));
    setStudents(prev => [...prev, ...updatedImported]);
    setCurrentClassId(newClassId);
    setShowLMS(false);
  };

  // Canvas Drawing Pad Methods for Kids Portfolio
  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.strokeStyle = brushColor;

    // Resolve coordinates supporting touch & mouse
    let clientX, clientY;
    if ('touches' in e) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    const rect = canvas.getBoundingClientRect();
    ctx.beginPath();
    ctx.moveTo(clientX - rect.left, clientY - rect.top);
    setIsDrawing(true);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let clientX, clientY;
    if ('touches' in e) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    const rect = canvas.getBoundingClientRect();
    ctx.lineTo(clientX - rect.left, clientY - rect.top);
    ctx.stroke();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const handleClearDrawing = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  };

  const handleSaveDrawingPortfolio = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const title = drawingTitle.trim() || 'Minha Obra de Arte';

    const base64Data = canvas.toDataURL('image/png');

    const execute = () => {
      const activeStud = students.find(s => s.id === activeStudentId) || students[0];
      const newItem: PortfolioItem = {
        id: `port_${Date.now()}`,
        studentId: activeStud.id,
        studentName: activeStud.name,
        classId: activeClass?.id || 'class_ramos_1',
        title,
        type: 'draw',
        content: base64Data,
        timestamp: new Date().toISOString(),
        status: 'pending' // awaits teacher review!
      };

      setPortfolios(prev => [newItem, ...prev]);
      setDrawSaved(true);
      setDrawingTitle('');
      handleClearDrawing();
      setTimeout(() => setDrawSaved(false), 2000);
    };

    handleSyncAction('submit_portfolio', { title, base64Data }, execute);
  };

  // Helper selectors
  const activeClass = classes.find(c => c.id === currentClassId);
  const classStudents = students.filter(s => s.classId === currentClassId);

  // Load Feedbacks list safely
  const activeFeedbacksList = JSON.parse(localStorage.getItem('dojo_feedbacks') || '[]');

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-gray-800 flex flex-col justify-between">
      
      {/* Top Universal Access Bar (Connection Status & Header Settings) */}
      <div className="bg-slate-900 text-white px-4 py-2 text-xs font-bold flex items-center justify-between shadow-md">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1.5 text-blue-400">
            <GraduationCap className="w-4 h-4" />
            DOJO CONNECT PLATFORM
          </span>
          <span className="text-slate-500">|</span>
          <button
            id="privacy-center-nav-btn"
            onClick={() => setShowPrivacy(true)}
            className="flex items-center gap-1 hover:text-blue-300 transition-colors cursor-pointer"
          >
            <Shield className="w-3.5 h-3.5" />
            Central de Privacidade (LGPD)
          </button>
        </div>

        {/* Global Connection Controls */}
        <div className="flex items-center gap-4">
          {/* Lang selector */}
          <div className="flex gap-1.5 items-center bg-slate-800 px-2.5 py-1 rounded-lg">
            <Flag className="w-3.5 h-3.5 text-slate-400" />
            <button id="lang-pt" onClick={() => setLang('pt')} className={`hover:text-white ${lang === 'pt' ? 'text-blue-400 font-extrabold' : 'text-slate-400 font-normal'}`}>PT</button>
            <span className="text-slate-600">/</span>
            <button id="lang-en" onClick={() => setLang('en')} className={`hover:text-white ${lang === 'en' ? 'text-blue-400 font-extrabold' : 'text-slate-400 font-normal'}`}>EN</button>
          </div>

          <button
            id="toggle-connection-btn"
            onClick={handleToggleOnline}
            className={`flex items-center gap-2 px-3 py-1 rounded-xl transition-all ${
              isOnline
                ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow'
                : 'bg-orange-600 hover:bg-orange-700 text-white animate-pulse'
            }`}
          >
            {isOnline ? (
              <>
                <Wifi className="w-4 h-4" />
                <span>Online</span>
              </>
            ) : (
              <>
                <WifiOff className="w-4 h-4" />
                <span>Offline</span>
              </>
            )}
          </button>

          {syncQueue.length > 0 && (
            <div className="flex items-center gap-1.5 bg-orange-500/10 border border-orange-500/20 text-orange-400 px-2.5 py-1 rounded-lg">
              <CloudLightning className="w-3.5 h-3.5 shrink-0" />
              <span>{syncQueue.length} Pendentes</span>
            </div>
          )}

          {userRole !== 'landing' && (
            <button
              id="role-logout-btn"
              onClick={() => {
                setUserRole('landing');
                setTeacherTab('classroom');
              }}
              className="flex items-center gap-1.5 bg-slate-800 hover:bg-red-950 hover:text-red-200 transition-all text-slate-300 py-1 px-3 rounded-lg border border-slate-700 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sair do Painel
            </button>
          )}
        </div>
      </div>

      {/* Synchronizing Screen Mask Overlay */}
      <AnimatePresence>
        {isSyncing && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-900/85 flex flex-col items-center justify-center text-center text-white"
          >
            <CloudLightning className="w-16 h-16 text-yellow-400 animate-bounce mb-4" />
            <h3 className="text-2xl font-black">Restaurando Conexão...</h3>
            <p className="text-sm text-slate-400 mt-2 max-w-xs">Sincronizando as ações offline com a nuvem escolar DojoConnect.</p>
            <div className="w-48 bg-slate-800 rounded-full h-2 mt-6 overflow-hidden">
              <div className="bg-yellow-400 h-2 rounded-full animate-pulse" style={{ width: '80%' }}></div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Render selected dashboard or Landing flow */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 py-6">

        {/* ==================== 1. LANDING PAGE ROLE SELECTION ==================== */}
        {userRole === 'landing' && (
          <div className="space-y-12 py-6">
            
            {/* Logo and Menu Navbar */}
            <div className="flex items-center justify-between pb-6 border-b border-gray-100">
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 rounded-2xl bg-emerald-500 flex items-center justify-center text-white font-extrabold shadow-md">
                  D
                </div>
                <div>
                  <h1 className="text-xl font-black text-slate-900 tracking-tight">DojoConnect</h1>
                  <p className="text-[10px] text-emerald-600 font-bold uppercase tracking-wider">Comunidade Conectada</p>
                </div>
              </div>

              <div className="hidden md:flex items-center gap-6 font-semibold text-sm text-slate-600">
                <a href="#professores" className="hover:text-emerald-600 transition-colors">Professores</a>
                <a href="#escolas" className="hover:text-emerald-600 transition-colors">Escolas</a>
                <a href="#recursos" className="hover:text-emerald-600 transition-colors">Recursos</a>
              </div>

              <div className="flex gap-2.5">
                <button
                  id="landing-entrar-prof"
                  onClick={() => setUserRole('teacher')}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-white text-slate-700 border border-gray-200 hover:bg-gray-50 transition-all cursor-pointer shadow-sm"
                >
                  Entrar como Professor
                </button>
                <button
                  id="landing-entrar-pai"
                  onClick={() => setUserRole('parent')}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-emerald-500 hover:bg-emerald-600 text-white transition-all cursor-pointer shadow-md"
                >
                  Entrar como Pai/Mãe
                </button>
              </div>
            </div>

            {/* Hero Heading Section */}
            <div className="text-center max-w-3xl mx-auto space-y-6 pt-6">
              <motion.h2
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-4xl md:text-5xl font-black text-slate-900 tracking-tight leading-tight"
              >
                Onde as salas de aula se transformam em <span className="text-emerald-500 underline decoration-wavy decoration-emerald-300">comunidades</span>
              </motion.h2>
              <p className="text-base text-slate-500 font-medium max-w-xl mx-auto">
                Amado por mais de 45 milhões de alunos, alunas, pais e mães. <span className="font-bold text-emerald-600">Grátis para professores, para sempre.</span>
              </p>
            </div>

            {/* Start As Grid Section */}
            <div className="space-y-4 pt-6">
              <h3 className="text-center text-sm font-bold text-slate-400 uppercase tracking-widest">Começar como...</h3>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                
                {/* 1. Professor Card */}
                <button
                  id="select-role-teacher-card"
                  onClick={() => setUserRole('teacher')}
                  className="bg-white p-6 rounded-3xl border border-gray-100 hover:border-amber-200 hover:shadow-xl transition-all flex flex-col items-center text-center gap-4 group cursor-pointer"
                >
                  <div className="w-16 h-16 rounded-2xl bg-amber-100 text-amber-500 flex items-center justify-center group-hover:scale-110 transition-transform">
                    <Heart className="w-8 h-8 fill-current" />
                  </div>
                  <div>
                    <h4 className="font-extrabold text-slate-900 text-base">Professor</h4>
                    <p className="text-xs text-slate-400 mt-1">Gerencie salas, dê pontos socioemocionais e converse com pais.</p>
                  </div>
                  <ChevronRight className="w-5 h-5 text-slate-300 group-hover:text-amber-500 transition-colors" />
                </button>

                {/* 2. Pai Card */}
                <button
                  id="select-role-parent-card"
                  onClick={() => setUserRole('parent')}
                  className="bg-white p-6 rounded-3xl border border-gray-100 hover:border-blue-200 hover:shadow-xl transition-all flex flex-col items-center text-center gap-4 group cursor-pointer"
                >
                  <div className="w-16 h-16 rounded-2xl bg-blue-100 text-blue-500 flex items-center justify-center group-hover:scale-110 transition-transform">
                    <BookOpen className="w-8 h-8" />
                  </div>
                  <div>
                    <h4 className="font-extrabold text-slate-900 text-base">Pai / Responsável</h4>
                    <p className="text-xs text-slate-400 mt-1">Acompanhe relatórios comportamentais e fale com os professores.</p>
                  </div>
                  <ChevronRight className="w-5 h-5 text-slate-300 group-hover:text-blue-500 transition-colors" />
                </button>

                {/* 3. Aluno Card */}
                <button
                  id="select-role-student-card"
                  onClick={() => setUserRole('student')}
                  className="bg-white p-6 rounded-3xl border border-gray-100 hover:border-emerald-200 hover:shadow-xl transition-all flex flex-col items-center text-center gap-4 group cursor-pointer"
                >
                  <div className="w-16 h-16 rounded-2xl bg-emerald-100 text-emerald-500 flex items-center justify-center group-hover:scale-110 transition-transform">
                    <Users className="w-8 h-8" />
                  </div>
                  <div>
                    <h4 className="font-extrabold text-slate-900 text-base">Aluno</h4>
                    <p className="text-xs text-slate-400 mt-1">Personalize seu monstrinho evolutivo e envie atividades.</p>
                  </div>
                  <ChevronRight className="w-5 h-5 text-slate-300 group-hover:text-emerald-500 transition-colors" />
                </button>

                {/* 4. Líder Escolar Card */}
                <button
                  id="select-role-leader-card"
                  onClick={() => setUserRole('leader')}
                  className="bg-white p-6 rounded-3xl border border-gray-100 hover:border-purple-200 hover:shadow-xl transition-all flex flex-col items-center text-center gap-4 group cursor-pointer"
                >
                  <div className="w-16 h-16 rounded-2xl bg-purple-100 text-purple-500 flex items-center justify-center group-hover:scale-110 transition-transform">
                    <Compass className="w-8 h-8" />
                  </div>
                  <div>
                    <h4 className="font-extrabold text-slate-900 text-base">Líder Escolar</h4>
                    <p className="text-xs text-slate-400 mt-1">Gerencie a secretaria, veja engajamento macro e integre LMS.</p>
                  </div>
                  <ChevronRight className="w-5 h-5 text-slate-300 group-hover:text-purple-500 transition-colors" />
                </button>

              </div>
            </div>

            {/* Love Wall Section */}
            <div className="bg-emerald-50/50 rounded-3xl p-8 border border-emerald-100/50 space-y-6">
              <div className="text-center space-y-1.5">
                <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">Mural do Amor</span>
                <h3 className="text-2xl font-black text-slate-900 tracking-tight">O que dizem os educadores reais</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                
                <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100/50">
                  <p className="text-xs text-slate-600 leading-relaxed italic">"O DojoConnect mudou drasticamente a forma como os pais se envolvem na minha turma. A tradução automática de mensagens é mágica!"</p>
                  <h5 className="font-bold text-xs text-slate-800 mt-4">— Prof. Ramos, 4º Ano</h5>
                </div>

                <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100/50">
                  <p className="text-xs text-slate-600 leading-relaxed italic">"Os alunos adoram ver seus avatares crescendo. Eles agora trabalham de forma colaborativa com foco nas competências emocionais."</p>
                  <h5 className="font-bold text-xs text-slate-800 mt-4">— Sra. Patrícia Lima, Gestora</h5>
                </div>

                <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100/50">
                  <p className="text-xs text-slate-600 leading-relaxed italic">"Importamos nossos 200 alunos do Moodle via API em 5 segundos. O ecossistema integrado poupou centenas de horas."</p>
                  <h5 className="font-bold text-xs text-slate-800 mt-4">— Dir. Helena Souza, Colégio Unidade Polo</h5>
                </div>

              </div>
            </div>

          </div>
        )}

        {/* ==================== 2. TEACHER DASHBOARD PANEL ==================== */}
        {userRole === 'teacher' && (
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            
            {/* Left Sidebar Menu */}
            <div className="lg:col-span-1 space-y-6">
              <div className="bg-white rounded-3xl p-5 border border-gray-100 shadow-sm space-y-4">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-blue-600 text-white flex items-center justify-center font-extrabold text-sm">
                    PR
                  </div>
                  <div>
                    <h3 className="font-extrabold text-xs text-slate-400">Escola Ativa</h3>
                    <h4 className="font-black text-sm text-slate-900">Colégio Estadual Unidade Polo</h4>
                  </div>
                </div>

                {/* Classes list */}
                <div className="border-t border-gray-50 pt-3 space-y-2">
                  <h5 className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Minhas Turmas</h5>
                  {classes.map(c => (
                    <button
                      key={c.id}
                      id={`class-select-${c.id}`}
                      onClick={() => setCurrentClassId(c.id)}
                      className={`w-full text-left p-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-between ${
                        c.id === currentClassId
                          ? 'bg-blue-50 text-blue-700 border-l-4 border-blue-600'
                          : 'hover:bg-gray-50 text-slate-700'
                      }`}
                    >
                      <span>🏫 {c.name}</span>
                      <span className="px-1.5 py-0.5 bg-gray-100 text-gray-500 rounded text-[9px]">{c.studentCount} Alunos</span>
                    </button>
                  ))}
                  <button
                    id="new-class-sidebar-btn"
                    onClick={() => {
                      const name = prompt('Insira o nome da nova turma:');
                      if (name) {
                        const newClassObj: Class = {
                          id: `class_${Date.now()}`,
                          name,
                          teacherId: 'teacher_1',
                          teacherName: 'Prof. Ramos',
                          studentCount: 0,
                          parentCount: 0
                        };
                        setClasses(prev => [...prev, newClassObj]);
                      }
                    }}
                    className="w-full text-left p-2.5 rounded-xl text-xs font-extrabold text-blue-600 hover:bg-blue-50/50 flex items-center gap-1.5 transition-all"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Criar nova turma
                  </button>
                </div>

                {/* Navigation links */}
                <div className="border-t border-gray-50 pt-3 space-y-1">
                  <h5 className="text-[10px] font-black text-slate-400 uppercase tracking-wider mb-2">Painel Docente</h5>
                  {[
                    { key: 'classroom', label: 'Sala de Aula 👾', icon: Users },
                    { key: 'stories', label: 'Story da Turma 🎥', icon: BookMarked },
                    { key: 'messages', label: 'Conversas Família 💬', icon: MessageSquare },
                    { key: 'calendar', label: 'Agenda & Calendário 📅', icon: CalendarIcon },
                    { key: 'portfolios', label: 'Portfólios Alunos 🎨', icon: FileText }
                  ].map(tab => {
                    const Icon = tab.icon;
                    return (
                      <button
                        key={tab.key}
                        id={`teacher-nav-${tab.key}`}
                        onClick={() => setTeacherTab(tab.key as any)}
                        className={`w-full text-left p-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                          teacherTab === tab.key
                            ? 'bg-blue-600 text-white shadow-md'
                            : 'hover:bg-gray-50 text-slate-600'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        <span>{tab.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Quick actions tool card */}
              <div className="bg-white rounded-3xl p-5 border border-gray-100 shadow-sm space-y-3.5">
                <h4 className="font-extrabold text-xs text-slate-400 uppercase tracking-wider">Ações Estratégicas</h4>
                <button
                  id="teacher-open-lms-btn"
                  onClick={() => setShowLMS(true)}
                  className="w-full py-2.5 px-3 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 border border-indigo-100 font-bold rounded-2xl text-xs flex items-center justify-center gap-2 transition-all"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Sincronizar LMS (Canvas)
                </button>
                <button
                  id="teacher-open-kit-btn"
                  onClick={() => setShowKitFerramentas(true)}
                  className="w-full py-2.5 px-3 bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-100 font-bold rounded-2xl text-xs flex items-center justify-center gap-2 transition-all"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Abrir Kit de Ferramentas
                </button>
              </div>
            </div>

            {/* Main Content Pane */}
            <div className="lg:col-span-3 space-y-6">
              
              {/* Classroom header banner */}
              <div className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white rounded-3xl p-6 shadow-md flex justify-between items-center">
                <div>
                  <h2 className="text-2xl font-black tracking-tight">{activeClass?.name || 'Sala Geral'}</h2>
                  <p className="text-xs text-blue-100 mt-1">Sala ativa para distribuição de feedbacks socioemocionais em tempo real.</p>
                </div>
                <div className="flex gap-2">
                  <span className="px-3 py-1 bg-white/10 rounded-full text-xs font-bold border border-white/10">
                    {classStudents.length} Alunos
                  </span>
                  <span className="px-3 py-1 bg-white/10 rounded-full text-xs font-bold border border-white/10">
                    {activeClass?.parentCount || 0} Pais Vinculados
                  </span>
                </div>
              </div>

              {/* TABS CONTROLLER */}
              {teacherTab === 'classroom' && (
                <div className="space-y-6">
                  
                  {/* Classroom students grid */}
                  <div className="flex justify-between items-center bg-white p-4 rounded-2xl border border-gray-50">
                    <h3 className="font-extrabold text-sm text-slate-800 uppercase tracking-wider">Alunos Registrados</h3>
                    <div className="flex gap-2">
                      <button
                        id="award-class-points-btn"
                        onClick={() => setSelectedStudentForFeedback('all')}
                        className="py-1.5 px-3.5 bg-yellow-400 hover:bg-yellow-500 text-slate-900 text-xs font-black rounded-xl transition-all flex items-center gap-1.5 cursor-pointer"
                      >
                        <Award className="w-4 h-4" />
                        Dar Feedback para Toda a Turma
                      </button>
                      <button
                        id="add-student-btn"
                        onClick={() => {
                          const name = prompt('Insira o nome do novo aluno:');
                          if (name) {
                            const newStudentObj: Student = {
                              id: `student_${Date.now()}`,
                              name,
                              points: 0,
                              classId: currentClassId,
                              parentEmail: `parent.${name.toLowerCase().replace(/\s+/g, '')}@email.com`,
                              parentName: `Responsável de ${name}`,
                              avatar: {
                                bodyColor: ['#4CAF50', '#2196F3', '#9C27B0', '#FF9800', '#FFEB3B', '#E91E63'][Math.floor(Math.random() * 6)],
                                eyes: Math.floor(Math.random() * 3) + 1,
                                mouth: ['smile', 'fangs', 'open', 'flat'][Math.floor(Math.random() * 4)] as any,
                                horns: Math.floor(Math.random() * 3),
                                accessory: ['none', 'sunglasses', 'crown', 'party'][Math.floor(Math.random() * 4)] as any,
                                level: 1
                              }
                            };
                            setStudents(prev => [...prev, newStudentObj]);
                          }
                        }}
                        className="py-1.5 px-3.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-black rounded-xl transition-all flex items-center gap-1 cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                        Novo Aluno
                      </button>
                    </div>
                  </div>

                  {classStudents.length === 0 ? (
                    <div className="bg-white rounded-3xl border border-gray-100 p-12 text-center text-slate-400 space-y-4">
                      <Users className="w-12 h-12 mx-auto text-slate-300" />
                      <div>
                        <h4 className="font-bold text-slate-700 text-base">Sua turma está vazia!</h4>
                        <p className="text-xs text-slate-400 max-w-xs mx-auto mt-1">Sincronize sua lista diretamente de um LMS ou adicione novos alunos manualmente.</p>
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
                      {classStudents.map(student => {
                        const isCelebrating = feedbackSuccessAnim === student.id || feedbackSuccessAnim === 'all';
                        return (
                          <motion.div
                            key={student.id}
                            id={`student-card-${student.id}`}
                            onClick={() => setSelectedStudentForFeedback(student.id)}
                            className={`bg-white rounded-3xl p-4 border border-gray-100 hover:border-blue-200 hover:shadow-lg transition-all flex flex-col items-center relative cursor-pointer group select-none ${
                              isCelebrating ? 'ring-4 ring-yellow-400 scale-105' : ''
                            }`}
                            whileHover={{ y: -3 }}
                          >
                            {/* Score bubble badge */}
                            <div className="absolute top-3 right-3 w-8 h-8 rounded-full bg-green-500 text-white font-black text-xs flex items-center justify-center border-2 border-white shadow-sm z-10">
                              {student.points}
                            </div>

                            {/* Cute SVG Monster Avatar */}
                            <SVGMonster avatar={student.avatar} size={70} animate={!isCelebrating} />

                            <h4 className="font-extrabold text-sm text-slate-900 mt-4 text-center">{student.name}</h4>
                            <p className="text-[9px] text-slate-400 font-bold uppercase mt-1">Nível {student.avatar.level} • Monstrinho</p>
                            
                            {/* Tap to feedback hint */}
                            <span className="text-[9px] font-extrabold text-blue-600 opacity-0 group-hover:opacity-100 transition-opacity mt-2">
                              + Dar feedback
                            </span>
                          </motion.div>
                        );
                      })}
                    </div>
                  )}

                </div>
              )}

              {teacherTab === 'stories' && (
                <FeedStories
                  stories={stories.filter(s => s.classId === currentClassId)}
                  userRole={userRole}
                  currentUserName="Prof. Ramos"
                  onPostStory={handlePostStory}
                  onAddComment={handleAddStoryComment}
                  onLikeStory={handleLikeStory}
                />
              )}

              {teacherTab === 'messages' && (
                <ChatConversas
                  messages={messages}
                  currentUserId="teacher_1"
                  currentUserRole={userRole}
                  currentUserName="Prof. Ramos"
                  onSendMessage={handleSendMessage}
                  isOnline={isOnline}
                />
              )}

              {teacherTab === 'calendar' && (
                <div className="space-y-6">
                  
                  {/* Calendar view and Event add form */}
                  <div className="bg-white p-5 rounded-3xl border border-gray-100 shadow-sm space-y-4">
                    <div className="flex justify-between items-center">
                      <h3 className="font-extrabold text-slate-900 text-sm uppercase tracking-wider">Próximos Eventos & Reuniões</h3>
                      <button
                        id="add-event-btn"
                        onClick={() => {
                          const title = prompt('Insira o título do evento:');
                          const description = prompt('Descrição do evento:');
                          const date = prompt('Data do evento (AAAA-MM-DD):', new Date().toISOString().split('T')[0]);
                          const time = prompt('Horário (HH:MM):', '14:00');
                          if (title && date) {
                            const newEventObj: SchoolEvent = {
                              id: `event_${Date.now()}`,
                              title,
                              description: description || '',
                              date,
                              time: time || '14:00',
                              classId: currentClassId,
                              type: 'event'
                            };
                            setEvents(prev => [...prev, newEventObj]);
                          }
                        }}
                        className="py-1.5 px-3 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl transition-all flex items-center gap-1 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Criar Novo Evento
                      </button>
                    </div>

                    <div className="space-y-3.5 max-h-[400px] overflow-y-auto">
                      {events.length === 0 ? (
                        <p className="text-center py-6 text-gray-400 text-xs">Nenhum evento agendado para esta turma.</p>
                      ) : (
                        events.map(event => (
                          <div key={event.id} className="p-4 bg-gray-50 rounded-2xl border border-gray-100 flex justify-between items-start gap-3">
                            <div>
                              <h4 className="font-bold text-sm text-slate-800">{event.title}</h4>
                              <p className="text-xs text-slate-500 mt-1">{event.description}</p>
                            </div>
                            <div className="text-right shrink-0">
                              <span className="inline-block px-2.5 py-1 bg-blue-50 text-blue-700 font-bold text-[10px] rounded-lg">
                                {event.date.split('-').reverse().join('/')} às {event.time}
                              </span>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                </div>
              )}

              {teacherTab === 'portfolios' && (
                <div className="space-y-6">
                  
                  {/* Portfolios Review and approving workflow */}
                  <div className="bg-white p-5 rounded-3xl border border-gray-100 shadow-sm space-y-4">
                    <h3 className="font-extrabold text-slate-900 text-sm uppercase tracking-wider">Aprovação de Portfólios de Alunos</h3>
                    <p className="text-xs text-gray-500">Veja os trabalhos submetidos pelos alunos. Uma vez aprovados, ficam disponíveis de forma definitiva no painel dos pais.</p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {portfolios.length === 0 ? (
                        <div className="col-span-2 py-12 text-center text-gray-400 text-xs">Nenhum portfólio submetido ainda.</div>
                      ) : (
                        portfolios.map(item => (
                          <div key={item.id} className="bg-gray-50 p-4 rounded-2xl border border-gray-100 flex flex-col justify-between gap-3">
                            <div className="space-y-2">
                              <div className="flex justify-between items-start">
                                <div>
                                  <h4 className="font-bold text-xs text-slate-800">{item.title}</h4>
                                  <p className="text-[10px] text-slate-400 font-semibold">Aluno: {item.studentName}</p>
                                </div>
                                <span className={`px-2 py-0.5 rounded text-[9px] font-extrabold uppercase ${
                                  item.status === 'approved' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                                }`}>
                                  {item.status === 'approved' ? 'Aprovado' : 'Aguardando Revisão'}
                                </span>
                              </div>

                              {item.type === 'draw' && item.content.startsWith('data:image') ? (
                                <div className="rounded-xl overflow-hidden border border-gray-200 max-h-[140px] bg-white">
                                  <img src={item.content} alt={item.title} className="object-contain w-full h-[140px]" referrerPolicy="no-referrer" />
                                </div>
                              ) : (
                                <p className="text-xs text-slate-600 bg-white p-2.5 rounded-xl border border-gray-100 line-clamp-3">
                                  {item.content}
                                </p>
                              )}
                            </div>

                            {item.status === 'pending' && (
                              <div className="flex gap-2">
                                <button
                                  id={`approve-portfolio-${item.id}`}
                                  onClick={() => {
                                    setPortfolios(prev =>
                                      prev.map(p => p.id === item.id ? { ...p, status: 'approved' } : p)
                                    );
                                  }}
                                  className="flex-1 py-1.5 px-3 bg-green-600 hover:bg-green-700 text-white font-bold text-xs rounded-xl shadow-sm transition-all"
                                >
                                  Aprovar Trabalho
                                </button>
                                <button
                                  id={`reject-portfolio-${item.id}`}
                                  onClick={() => {
                                    setPortfolios(prev => prev.filter(p => p.id !== item.id));
                                  }}
                                  className="py-1.5 px-3 text-red-500 hover:bg-red-50 font-bold text-xs rounded-xl border border-gray-200 transition-all"
                                >
                                  Excluir
                                </button>
                              </div>
                            )}
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                </div>
              )}

            </div>

          </div>
        )}

        {/* ==================== 3. PARENT / RESPONSIBLE DASHBOARD PANEL ==================== */}
        {userRole === 'parent' && (
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            
            {/* Sidebar selection */}
            <div className="lg:col-span-1 space-y-6">
              <div className="bg-white rounded-3xl p-5 border border-gray-100 shadow-sm space-y-4">
                <div className="text-center pb-4 border-b border-gray-50 space-y-2">
                  <div className="w-12 h-12 rounded-full bg-blue-100 text-blue-600 font-black text-lg flex items-center justify-center mx-auto">
                    DH
                  </div>
                  <div>
                    <h3 className="font-extrabold text-sm text-slate-900">Família Hubert</h3>
                    <p className="text-[10px] text-gray-400 font-semibold">Responsável: Sr. Daniel Hubert</p>
                  </div>
                </div>

                {/* Child selection list */}
                <div className="space-y-2 pt-2">
                  <h5 className="text-[10px] font-black text-slate-400 uppercase tracking-wider mb-2">Meus Filhos</h5>
                  {students.map(student => (
                    <button
                      key={student.id}
                      id={`parent-select-child-${student.id}`}
                      onClick={() => setActiveStudentId(student.id)}
                      className={`w-full text-left p-2.5 rounded-2xl text-xs font-bold transition-all flex items-center gap-3 ${
                        student.id === activeStudentId
                          ? 'bg-blue-50 text-blue-700 border-l-4 border-blue-600'
                          : 'hover:bg-gray-50 text-slate-700'
                      }`}
                    >
                      <SVGMonster avatar={student.avatar} size={30} animate={false} />
                      <div>
                        <h6 className="font-bold">{student.name}</h6>
                        <p className="text-[9px] text-gray-400">Pontos: {student.points}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Chat Direct access */}
              <div className="bg-white rounded-3xl p-5 border border-gray-100 shadow-sm space-y-3.5">
                <h4 className="font-extrabold text-xs text-slate-400 uppercase tracking-wider">Contato Direto</h4>
                <p className="text-[10px] text-slate-500 leading-relaxed">Fale com o professor titular ou secretaria do Colégio Estadual Unidade Polo.</p>
              </div>
            </div>

            {/* Main Parent Dashboard panels */}
            <div className="lg:col-span-3 space-y-6">
              
              {/* Header Profile Info child */}
              <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex flex-col md:flex-row gap-6 items-center">
                <SVGMonster avatar={(students.find(s => s.id === activeStudentId) || students[0]).avatar} size={90} animate={true} />
                <div className="text-center md:text-left space-y-1 flex-1">
                  <div className="flex flex-col md:flex-row md:items-center gap-2">
                    <h3 className="text-2xl font-black text-slate-900 tracking-tight">
                      {(students.find(s => s.id === activeStudentId) || students[0]).name}
                    </h3>
                    <span className="inline-block px-2.5 py-1 bg-yellow-100 text-yellow-800 font-black text-[10px] rounded-full uppercase self-center">
                      Nível {(students.find(s => s.id === activeStudentId) || students[0]).avatar.level} Eletivo
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 font-medium">Turma: {activeClass?.name || 'Turma de Prof Ramos'}</p>
                  <p className="text-xs text-slate-400 leading-relaxed max-w-md pt-1">
                    Visualize o progresso comportamental das competências socioemocionais (foco, colaboração, empatia, resiliência) e submissões do portfólio.
                  </p>
                </div>
              </div>

              {/* Grid content tabs for Parent */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                
                {/* 1 & 2. SEL Analysis Charts & Timeline */}
                <div className="md:col-span-2 space-y-6">
                  <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm space-y-4">
                    <h3 className="font-extrabold text-slate-900 text-sm uppercase tracking-wider">Aprendizado Socioemocional (SEL)</h3>
                    <SELCharts
                      student={students.find(s => s.id === activeStudentId) || students[0]}
                      feedbacks={activeFeedbacksList}
                    />
                  </div>
                </div>

                {/* 3. Class Stories Closed Feed & Conversations */}
                <div className="space-y-6">
                  
                  {/* Closed loop class Feed */}
                  <div className="bg-white p-5 rounded-3xl border border-gray-100 shadow-sm space-y-4">
                    <h3 className="font-extrabold text-slate-900 text-sm uppercase tracking-wider">Mural da Turma 🎥</h3>
                    <div className="space-y-4 max-h-[400px] overflow-y-auto pr-1">
                      {stories.length === 0 ? (
                        <p className="text-xs text-gray-400 py-6 text-center">Nenhuma publicação registrada para esta turma.</p>
                      ) : (
                        stories.map(story => (
                          <div key={story.id} className="p-3 bg-gray-50 rounded-2xl border border-gray-100 space-y-2">
                            <span className="text-[9px] font-bold text-blue-600 block">{story.teacherName} • {new Date(story.timestamp).toLocaleDateString('pt-BR')}</span>
                            <p className="text-xs text-gray-700 leading-relaxed line-clamp-3">{story.content}</p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  {/* Immediate Direct Chat widget */}
                  <div className="bg-white p-5 rounded-3xl border border-gray-100 shadow-sm space-y-4">
                    <h3 className="font-extrabold text-slate-900 text-sm uppercase tracking-wider">Bate-papo com Professores 💬</h3>
                    <ChatConversas
                      messages={messages}
                      currentUserId="pai.hubert@email.com"
                      currentUserRole={userRole}
                      currentUserName="Daniel Hubert"
                      onSendMessage={handleSendMessage}
                      isOnline={isOnline}
                    />
                  </div>

                </div>

              </div>

            </div>

          </div>
        )}

        {/* ==================== 4. STUDENT DASHBOARD PANEL ==================== */}
        {userRole === 'student' && (
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            
            {/* Sidebar with active student monstrinho info */}
            <div className="lg:col-span-1 space-y-6">
              <div className="bg-white rounded-3xl p-5 border border-gray-100 shadow-sm space-y-4">
                <div className="text-center pb-4 border-b border-gray-50 space-y-2">
                  <h3 className="font-extrabold text-xs text-slate-400 uppercase tracking-wider">Perfil do Estudante</h3>
                  <div className="flex justify-center">
                    <SVGMonster avatar={(students.find(s => s.id === activeStudentId) || students[0]).avatar} size={80} animate={true} />
                  </div>
                  <div>
                    <h4 className="font-black text-lg text-slate-900">
                      {(students.find(s => s.id === activeStudentId) || students[0]).name}
                    </h4>
                    <p className="text-[10px] text-gray-400 font-bold uppercase mt-0.5">Nível {(students.find(s => s.id === activeStudentId) || students[0]).avatar.level} Monstrinho</p>
                  </div>
                </div>

                {/* Profile selection for kids */}
                <div className="space-y-2 pt-2">
                  <h5 className="text-[10px] font-black text-slate-400 uppercase tracking-wider mb-2">Entrar como...</h5>
                  {students.map(student => (
                    <button
                      key={student.id}
                      id={`student-select-profile-${student.id}`}
                      onClick={() => setActiveStudentId(student.id)}
                      className={`w-full text-left p-2.5 rounded-2xl text-xs font-bold transition-all flex items-center gap-3 ${
                        student.id === activeStudentId
                          ? 'bg-emerald-50 text-emerald-700 border-l-4 border-emerald-500'
                          : 'hover:bg-gray-50 text-slate-700'
                      }`}
                    >
                      <SVGMonster avatar={student.avatar} size={30} animate={false} />
                      <span className="font-bold">{student.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Avatar leveling indicator progress bar */}
              <div className="bg-white rounded-3xl p-5 border border-gray-100 shadow-sm space-y-3.5">
                <h4 className="font-extrabold text-xs text-slate-400 uppercase tracking-wider">Próxima Evolução ⚡</h4>
                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-bold">
                    <span className="text-gray-500">Progresso de Nível</span>
                    <span className="text-emerald-600">{(students.find(s => s.id === activeStudentId) || students[0]).points} / 50 pts</span>
                  </div>
                  <div className="w-full bg-gray-100 h-3 rounded-full overflow-hidden">
                    <div
                      className="bg-emerald-500 h-3 rounded-full transition-all duration-500"
                      style={{ width: `${Math.min(100, (((students.find(s => s.id === activeStudentId) || students[0]).points) / 50) * 100)}%` }}
                    ></div>
                  </div>
                  <p className="text-[9px] text-slate-400 leading-relaxed font-semibold">Consiga mais feedbacks positivos de seus professores para desbloquear asas, auras douradas e coroas mágicas para seu monstrinho!</p>
                </div>
              </div>
            </div>

            {/* Customizer & Creative digital portfolio for students */}
            <div className="lg:col-span-3 space-y-6">
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* 1. Interactive Monstrinho SVG Customizer */}
                <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm space-y-4">
                  <h3 className="font-extrabold text-slate-900 text-sm uppercase tracking-wider flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-emerald-500" />
                    Personalize seu Monstrinho Evolutivo!
                  </h3>
                  
                  <div className="space-y-4">
                    {/* Select Body color */}
                    <div>
                      <label className="block text-[10px] font-black text-gray-500 uppercase mb-2">Cor do Corpo</label>
                      <div className="flex gap-2.5 flex-wrap">
                        {MONSTER_COLORS.map(color => (
                          <button
                            key={color.hex}
                            id={`cust-color-${color.name.split(' ')[0]}`}
                            onClick={() => {
                              setStudents(prev =>
                                prev.map(s => s.id === activeStudentId ? { ...s, avatar: { ...s.avatar, bodyColor: color.hex } } : s)
                              );
                            }}
                            className={`w-8 h-8 rounded-full border-2 transition-transform hover:scale-110 ${color.bg} ${
                              (students.find(s => s.id === activeStudentId) || students[0]).avatar.bodyColor === color.hex
                                ? 'border-slate-800 scale-105 shadow-md'
                                : 'border-transparent'
                            }`}
                            title={color.name}
                          />
                        ))}
                      </div>
                    </div>

                    {/* Select Eyes */}
                    <div>
                      <label className="block text-[10px] font-black text-gray-500 uppercase mb-1.5">Olhos</label>
                      <select
                        id="cust-eyes-select"
                        value={(students.find(s => s.id === activeStudentId) || students[0]).avatar.eyes}
                        onChange={e => {
                          const val = parseInt(e.target.value);
                          setStudents(prev =>
                            prev.map(s => s.id === activeStudentId ? { ...s, avatar: { ...s.avatar, eyes: val } } : s)
                          );
                        }}
                        className="w-full text-xs p-2.5 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:outline-none"
                      >
                        {EYE_OPTIONS.map(opt => (
                          <option key={opt.value} value={opt.value}>{opt.label}</option>
                        ))}
                      </select>
                    </div>

                    {/* Select Mouth */}
                    <div>
                      <label className="block text-[10px] font-black text-gray-500 uppercase mb-1.5">Expressão da Boca</label>
                      <select
                        id="cust-mouth-select"
                        value={(students.find(s => s.id === activeStudentId) || students[0]).avatar.mouth}
                        onChange={e => {
                          const val = e.target.value as any;
                          setStudents(prev =>
                            prev.map(s => s.id === activeStudentId ? { ...s, avatar: { ...s.avatar, mouth: val } } : s)
                          );
                        }}
                        className="w-full text-xs p-2.5 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:outline-none"
                      >
                        {MOUTH_OPTIONS.map(opt => (
                          <option key={opt.value} value={opt.value}>{opt.label}</option>
                        ))}
                      </select>
                    </div>

                    {/* Select Horns */}
                    <div>
                      <label className="block text-[10px] font-black text-gray-500 uppercase mb-1.5">Chifres</label>
                      <select
                        id="cust-horns-select"
                        value={(students.find(s => s.id === activeStudentId) || students[0]).avatar.horns}
                        onChange={e => {
                          const val = parseInt(e.target.value);
                          setStudents(prev =>
                            prev.map(s => s.id === activeStudentId ? { ...s, avatar: { ...s.avatar, horns: val } } : s)
                          );
                        }}
                        className="w-full text-xs p-2.5 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:outline-none"
                      >
                        {HORN_OPTIONS.map(opt => (
                          <option key={opt.value} value={opt.value}>{opt.label}</option>
                        ))}
                      </select>
                    </div>

                    {/* Select Accessories */}
                    <div>
                      <label className="block text-[10px] font-black text-gray-500 uppercase mb-1.5">Acessórios</label>
                      <select
                        id="cust-accessory-select"
                        value={(students.find(s => s.id === activeStudentId) || students[0]).avatar.accessory}
                        onChange={e => {
                          const val = e.target.value as any;
                          setStudents(prev =>
                            prev.map(s => s.id === activeStudentId ? { ...s, avatar: { ...s.avatar, accessory: val } } : s)
                          );
                        }}
                        className="w-full text-xs p-2.5 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:outline-none"
                      >
                        {ACCESSORY_OPTIONS.map(opt => (
                          <option key={opt.value} value={opt.value}>{opt.label}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                {/* 2. Interactive HTML5 Drawing canvas for Portfolio items submission */}
                <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm space-y-4">
                  <h3 className="font-extrabold text-slate-900 text-sm uppercase tracking-wider flex items-center gap-1.5">
                    <PenTool className="w-4 h-4 text-blue-500" />
                    Quadro de Pintura Digital (Portfólio)
                  </h3>
                  
                  <div className="space-y-4">
                    <input
                      id="student-draw-title"
                      type="text"
                      placeholder="Dê um título para o seu trabalho..."
                      value={drawingTitle}
                      onChange={e => setDrawingTitle(e.target.value)}
                      className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-gray-200 focus:outline-none"
                    />

                    {/* Canvas paint box */}
                    <div className="border border-gray-200 rounded-2xl overflow-hidden bg-slate-50 relative">
                      <canvas
                        ref={canvasRef}
                        width={300}
                        height={180}
                        onMouseDown={startDrawing}
                        onMouseMove={draw}
                        onMouseUp={stopDrawing}
                        onMouseLeave={stopDrawing}
                        onTouchStart={startDrawing}
                        onTouchMove={draw}
                        onTouchEnd={stopDrawing}
                        className="w-full bg-white cursor-crosshair h-[180px] block touch-none"
                      />
                    </div>

                    {/* Palette colors & canvas actions */}
                    <div className="flex justify-between items-center gap-4 flex-wrap">
                      <div className="flex gap-1.5">
                        {['#F44336', '#E91E63', '#9C27B0', '#2196F3', '#4CAF50', '#FFEB3B', '#FF9800', '#111827'].map(col => (
                          <button
                            key={col}
                            id={`brush-col-${col}`}
                            onClick={() => setBrushColor(col)}
                            className={`w-5 h-5 rounded-full border transition-all ${
                              brushColor === col ? 'scale-110 border-slate-950 ring-2 ring-slate-200 shadow-sm' : 'border-gray-200'
                            }`}
                            style={{ backgroundColor: col }}
                          />
                        ))}
                      </div>

                      <div className="flex gap-2">
                        <button
                          id="student-clear-draw"
                          onClick={handleClearDrawing}
                          className="py-1 px-2.5 border border-gray-200 hover:bg-gray-50 text-[10px] font-bold text-gray-600 rounded-lg transition-all"
                        >
                          Limpar
                        </button>
                        <button
                          id="student-save-draw"
                          onClick={handleSaveDrawingPortfolio}
                          className="py-1 px-3 bg-blue-600 hover:bg-blue-700 text-white text-[10px] font-extrabold rounded-lg shadow transition-all"
                        >
                          {drawSaved ? 'Trabalho Enviado! ✨' : 'Enviar ao Portfólio'}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

              </div>

            </div>

          </div>
        )}

        {/* ==================== 5. SCHOOL LEADER / INSTITUTION PANEL ==================== */}
        {userRole === 'leader' && (
          <div className="space-y-6">
            
            {/* Institution Header Stats */}
            <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-md flex flex-col md:flex-row gap-6 justify-between items-center">
              <div>
                <h2 className="text-3xl font-black text-slate-900 tracking-tight">Painel Executivo da Direção</h2>
                <p className="text-xs text-slate-500 mt-1">Colégio Estadual Unidade Polo • 14 professores • 240 alunos cadastrados</p>
              </div>
              <div className="flex gap-3">
                <button
                  id="leader-open-lms-btn"
                  onClick={() => setShowLMS(true)}
                  className="py-2.5 px-5 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs rounded-xl shadow-md transition-all flex items-center gap-2"
                >
                  <RefreshCw className="w-4 h-4" />
                  Sincronizar LMS Institucional
                </button>
              </div>
            </div>

            {/* Institution KPIs stats grid */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              
              <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm text-center">
                <h5 className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Feedbacks Distribuídos</h5>
                <h3 className="text-3xl font-black text-emerald-600 mt-2">1.842 pts</h3>
                <p className="text-[10px] text-emerald-600 font-bold mt-1">+14% esta semana</p>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm text-center">
                <h5 className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Taxa de Conexão Familiar</h5>
                <h3 className="text-3xl font-black text-blue-600 mt-2">92%</h3>
                <p className="text-[10px] text-blue-600 font-bold mt-1">Famílias autorizadas</p>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm text-center">
                <h5 className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Mural de Stories Ativos</h5>
                <h3 className="text-3xl font-black text-purple-600 mt-2">84 posts</h3>
                <p className="text-[10px] text-purple-600 font-bold mt-1">Atualizações semanais</p>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm text-center">
                <h5 className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Traduções AI Automáticas</h5>
                <h3 className="text-3xl font-black text-indigo-600 mt-2">512 msgs</h3>
                <p className="text-[10px] text-indigo-600 font-bold mt-1">Integrador linguístico</p>
              </div>

            </div>

            {/* General roster configuration panel */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* LMS Setup Integration detail view */}
              <LMSIntegration onImportSuccess={handleLMSImportSuccess} />

              {/* institution general bulletin */}
              <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm space-y-4">
                <h3 className="font-extrabold text-slate-900 text-sm uppercase tracking-wider">Boletim Escolar & Avisos Gerais</h3>
                <p className="text-xs text-gray-500">Crie avisos administrativos que serão disparados para todas as famílias do colégio.</p>
                
                <div className="space-y-3">
                  <input
                    id="leader-notice-title"
                    type="text"
                    placeholder="Título do aviso..."
                    className="w-full text-xs px-3 py-2.5 rounded-xl border border-gray-200"
                  />
                  <textarea
                    id="leader-notice-desc"
                    rows={3}
                    placeholder="Escreva a mensagem geral para os pais..."
                    className="w-full text-xs p-3 rounded-xl border border-gray-200 resize-none"
                  />
                  <button
                    id="leader-publish-notice-btn"
                    onClick={() => {
                      alert('Aviso disparado por e-mail e notificação push para 240 pais!');
                    }}
                    className="w-full py-2 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md transition-all"
                  >
                    Disparar Comunicado Geral
                  </button>
                </div>
              </div>

            </div>

          </div>
        )}

      </main>

      {/* Footer Branding Area */}
      <footer className="bg-white border-t border-gray-100 py-6 px-4 text-center mt-12 text-xs text-slate-400 space-y-2.5">
        <p className="font-extrabold tracking-tight">DojoConnect © 2026 • Plataforma de Comunidades Conectadas</p>
        <div className="flex justify-center gap-4 text-[11px] font-semibold text-slate-500">
          <a href="#empresa" className="hover:text-emerald-600">Empresa</a>
          <a href="#suporte" className="hover:text-emerald-600">Suporte Técnico</a>
          <a href="#apps" className="hover:text-emerald-600">Aplicativos</a>
          <button id="privacy-launcher" onClick={() => setShowPrivacy(true)} className="hover:text-emerald-600 cursor-pointer">Central de Privacidade & LGPD</button>
        </div>
      </footer>

      {/* ==================== 6. MODALS OVERLAYS ==================== */}

      {/* A. PRIVACY GRANULAR LGPD MODAL */}
      <AnimatePresence>
        {showPrivacy && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <PrivacyCenter onClose={() => setShowPrivacy(false)} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* B. LMS SYNCHRONIZATION MODAL */}
      <AnimatePresence>
        {showLMS && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <div className="max-w-lg w-full relative">
              <button
                id="lms-modal-close"
                onClick={() => setShowLMS(false)}
                className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 font-extrabold text-sm z-10"
              >
                Fechar
              </button>
              <LMSIntegration onImportSuccess={handleLMSImportSuccess} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* C. TEACHER'S TOOL KIT MODAL */}
      <AnimatePresence>
        {showKitFerramentas && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <KitFerramentas
              students={classStudents}
              onSaveAttendance={handleSaveAttendanceLog}
              onClose={() => setShowKitFerramentas(false)}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* D. AWARD POINT / SOCIO-EMOTIONAL COMPETENCIES MODAL */}
      <AnimatePresence>
        {selectedStudentForFeedback !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <div className="bg-white rounded-3xl p-6 max-w-lg w-full border border-gray-100 shadow-xl max-h-[90vh] overflow-y-auto space-y-5">
              
              {/* Header selection name */}
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-xl font-bold text-gray-900 tracking-tight">
                    {selectedStudentForFeedback === 'all'
                      ? 'Dar Feedback para Toda a Turma! 🌟'
                      : `Dar Feedback para: ${students.find(s => s.id === selectedStudentForFeedback)?.name} 👾`}
                  </h3>
                  <p className="text-xs text-gray-400">Selecione uma competência socioemocional ou comportamental para atribuir feedbacks</p>
                </div>
                <button
                  id="feedback-modal-close"
                  onClick={() => setSelectedStudentForFeedback(null)}
                  className="text-gray-400 hover:text-gray-600 font-bold text-sm"
                >
                  Fechar
                </button>
              </div>

              {/* positive skills list */}
              <div className="space-y-3">
                <h4 className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">Habilidades Positivas (+1 pt)</h4>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { name: 'Foco & Concentração', emoji: '🎯', points: 1 },
                    { name: 'Colaboração', emoji: '🤝', points: 1 },
                    { name: 'Empatia', emoji: '❤️', points: 1 },
                    { name: 'Resiliência', emoji: '💪', points: 1 },
                    { name: 'Participação', emoji: '✨', points: 1 },
                    { name: 'Trabalho Duro', emoji: '🚀', points: 1 }
                  ].map(skill => (
                    <button
                      key={skill.name}
                      id={`skill-positive-${skill.name.split(' ')[0]}`}
                      onClick={() => handleAwardPoint(selectedStudentForFeedback, 'positive', skill)}
                      className="p-3 bg-emerald-50 hover:bg-emerald-100 border border-emerald-100 rounded-2xl text-left flex items-center gap-3 transition-all cursor-pointer group hover:scale-[1.02]"
                    >
                      <span className="text-2xl group-hover:scale-110 transition-transform">{skill.emoji}</span>
                      <div>
                        <h5 className="text-xs font-bold text-emerald-900">{skill.name}</h5>
                        <p className="text-[9px] text-emerald-600 font-semibold">+1 ponto</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* needs improvement skills list */}
              <div className="space-y-3 border-t border-gray-50 pt-4">
                <h4 className="text-[10px] font-black text-rose-500 uppercase tracking-widest">Atenção / Precisando Melhorar (-1 pt)</h4>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { name: 'Falta de Foco', emoji: '😴', points: 1 },
                    { name: 'Interrupção de Aula', emoji: '📣', points: 1 },
                    { name: 'Trabalho incompleto', emoji: '📝', points: 1 },
                    { name: 'Fora de Atividade', emoji: '🧭', points: 1 }
                  ].map(skill => (
                    <button
                      key={skill.name}
                      id={`skill-needs-${skill.name.split(' ')[0]}`}
                      onClick={() => handleAwardPoint(selectedStudentForFeedback, 'improvement', skill)}
                      className="p-3 bg-rose-50 hover:bg-rose-100 border border-rose-100 rounded-2xl text-left flex items-center gap-3 transition-all cursor-pointer group hover:scale-[1.02]"
                    >
                      <span className="text-2xl group-hover:scale-110 transition-transform">{skill.emoji}</span>
                      <div>
                        <h5 className="text-xs font-bold text-rose-900">{skill.name}</h5>
                        <p className="text-[9px] text-rose-500 font-semibold">-1 ponto</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

            </div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
