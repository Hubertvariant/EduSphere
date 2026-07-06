import { useState, useEffect } from 'react';
import { Calendar, Clock, Users, Play, Pause, RotateCcw, Check, CheckCircle2, UserCheck, Sparkles, Shuffle } from 'lucide-react';
import { Student } from '../types';

interface KitFerramentasProps {
  students: Student[];
  onSaveAttendance: (attendance: Record<string, 'present' | 'absent' | 'late'>) => void;
  onClose: () => void;
}

export function KitFerramentas({ students, onSaveAttendance, onClose }: KitFerramentasProps) {
  const [activeTab, setActiveTab] = useState<'attendance' | 'timer' | 'groups'>('timer');

  // --- FREQUÊNCIA ---
  const [attendance, setAttendance] = useState<Record<string, 'present' | 'absent' | 'late'>>(() => {
    const initial: Record<string, 'present' | 'absent' | 'late'> = {};
    students.forEach(s => {
      initial[s.id] = 'present';
    });
    return initial;
  });
  const [attendanceSaved, setAttendanceSaved] = useState(false);

  const handleToggleAttendance = (studentId: string, status: 'present' | 'absent' | 'late') => {
    setAttendance(prev => ({
      ...prev,
      [studentId]: status
    }));
  };

  const handleSaveAttendance = () => {
    onSaveAttendance(attendance);
    setAttendanceSaved(true);
    setTimeout(() => {
      setAttendanceSaved(false);
    }, 2000);
  };

  // --- TEMPORIZADOR ---
  const [timeLeft, setTimeLeft] = useState(60); // default 1 min
  const [timerRunning, setTimerRunning] = useState(false);
  const [presetTime, setPresetTime] = useState(60);

  useEffect(() => {
    let interval: any = null;
    if (timerRunning && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft(prev => prev - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      setTimerRunning(false);
    }
    return () => clearInterval(interval);
  }, [timerRunning, timeLeft]);

  const handleStartStopTimer = () => {
    setTimerRunning(!timerRunning);
  };

  const handleResetTimer = () => {
    setTimerRunning(false);
    setTimeLeft(presetTime);
  };

  const handlePreset = (seconds: number) => {
    setTimerRunning(false);
    setPresetTime(seconds);
    setTimeLeft(seconds);
  };

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // --- GRUPOS ALEATÓRIOS ---
  const [groupSize, setGroupSize] = useState(2);
  const [generatedGroups, setGeneratedGroups] = useState<string[][]>([]);
  const [isShuffling, setIsShuffling] = useState(false);

  const handleGenerateGroups = () => {
    if (students.length === 0) return;
    setIsShuffling(true);
    setGeneratedGroups([]);

    setTimeout(() => {
      const shuffled = [...students].sort(() => Math.random() - 0.5);
      const groups: string[][] = [];
      for (let i = 0; i < shuffled.length; i += groupSize) {
        groups.push(shuffled.slice(i, i + groupSize).map(s => s.name));
      }
      setGeneratedGroups(groups);
      setIsShuffling(false);
    }, 1200);
  };

  return (
    <div className="bg-white rounded-3xl p-6 max-w-lg w-full border border-gray-100 shadow-xl max-h-[90vh] overflow-y-auto">
      <div className="flex justify-between items-center mb-5">
        <h3 className="text-xl font-bold text-gray-900 flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-purple-500" />
          Kit de Ferramentas
        </h3>
        <button
          id="kit-close-btn"
          onClick={onClose}
          className="text-gray-400 hover:text-gray-600 font-bold text-sm"
        >
          Fechar
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 bg-gray-50 p-1.5 rounded-2xl">
        <button
          id="kit-tab-timer"
          onClick={() => setActiveTab('timer')}
          className={`flex-1 py-2.5 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all ${
            activeTab === 'timer'
              ? 'bg-white text-blue-600 shadow-sm'
              : 'text-gray-500 hover:text-gray-800'
          }`}
        >
          <Clock className="w-4 h-4" />
          Temporizador
        </button>
        <button
          id="kit-tab-attendance"
          onClick={() => setActiveTab('attendance')}
          className={`flex-1 py-2.5 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all ${
            activeTab === 'attendance'
              ? 'bg-white text-blue-600 shadow-sm'
              : 'text-gray-500 hover:text-gray-800'
          }`}
        >
          <Calendar className="w-4 h-4" />
          Frequência
        </button>
        <button
          id="kit-tab-groups"
          onClick={() => setActiveTab('groups')}
          className={`flex-1 py-2.5 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all ${
            activeTab === 'groups'
              ? 'bg-white text-blue-600 shadow-sm'
              : 'text-gray-500 hover:text-gray-800'
          }`}
        >
          <Users className="w-4 h-4" />
          Grupos
        </button>
      </div>

      {/* TEMPORIZADOR PANEL */}
      {activeTab === 'timer' && (
        <div className="text-center py-4 space-y-6">
          <div className="relative inline-flex items-center justify-center">
            {/* Animated Ring Indicator */}
            <svg className="w-44 h-44 transform -rotate-90">
              <circle
                cx="88"
                cy="88"
                r="80"
                stroke="#E5E7EB"
                strokeWidth="6"
                fill="transparent"
              />
              <circle
                cx="88"
                cy="88"
                r="80"
                stroke="#3B82F6"
                strokeWidth="8"
                fill="transparent"
                strokeDasharray={2 * Math.PI * 80}
                strokeDashoffset={2 * Math.PI * 80 * (1 - timeLeft / presetTime)}
                strokeLinecap="round"
                className="transition-all duration-1000"
              />
            </svg>
            <div className="absolute flex flex-col items-center">
              <span className="text-4xl font-black text-gray-900 tracking-wider font-mono">
                {formatTime(timeLeft)}
              </span>
              <span className="text-[10px] uppercase font-bold text-gray-400 mt-1">
                {timerRunning ? 'Em andamento' : 'Pausado'}
              </span>
            </div>
          </div>

          {/* Presets */}
          <div className="flex justify-center gap-2">
            {[30, 60, 120, 300].map(sec => (
              <button
                key={sec}
                id={`preset-${sec}`}
                onClick={() => handlePreset(sec)}
                className={`py-1.5 px-3 text-xs font-semibold rounded-lg border transition-all ${
                  presetTime === sec
                    ? 'bg-blue-50 border-blue-200 text-blue-600'
                    : 'bg-white border-gray-200 text-gray-500 hover:bg-gray-50'
                }`}
              >
                {sec < 60 ? `${sec}s` : `${sec / 60}m`}
              </button>
            ))}
          </div>

          {/* Controls */}
          <div className="flex justify-center gap-4">
            <button
              id="timer-reset-btn"
              onClick={handleResetTimer}
              className="p-3 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-full transition-all"
            >
              <RotateCcw className="w-5 h-5" />
            </button>
            <button
              id="timer-toggle-btn"
              onClick={handleStartStopTimer}
              className={`p-4 text-white rounded-full shadow-lg transition-all hover:scale-105 ${
                timerRunning ? 'bg-orange-500 hover:bg-orange-600' : 'bg-blue-600 hover:bg-blue-700'
              }`}
            >
              {timerRunning ? <Pause className="w-6 h-6" fill="white" /> : <Play className="w-6 h-6" fill="white" />}
            </button>
          </div>
        </div>
      )}

      {/* FREQUÊNCIA PANEL */}
      {activeTab === 'attendance' && (
        <div className="space-y-4">
          <p className="text-xs text-gray-500">Marque a presença diária de cada aluno. A frequência gera métricas consolidadas na secretaria escolar.</p>
          <div className="space-y-2 max-h-[250px] overflow-y-auto pr-1">
            {students.map(student => (
              <div key={student.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-2xl border border-gray-100">
                <span className="text-sm font-bold text-gray-800">{student.name}</span>
                <div className="flex gap-1.5">
                  <button
                    id={`attendance-${student.id}-present`}
                    onClick={() => handleToggleAttendance(student.id, 'present')}
                    className={`px-3 py-1.5 text-[10px] font-extrabold rounded-lg border transition-all ${
                      attendance[student.id] === 'present'
                        ? 'bg-green-100 border-green-200 text-green-700 shadow-sm'
                        : 'bg-white border-gray-200 text-gray-400 hover:bg-gray-50'
                    }`}
                  >
                    Presente
                  </button>
                  <button
                    id={`attendance-${student.id}-absent`}
                    onClick={() => handleToggleAttendance(student.id, 'absent')}
                    className={`px-3 py-1.5 text-[10px] font-extrabold rounded-lg border transition-all ${
                      attendance[student.id] === 'absent'
                        ? 'bg-red-100 border-red-200 text-red-700 shadow-sm'
                        : 'bg-white border-gray-200 text-gray-400 hover:bg-gray-50'
                    }`}
                  >
                    Falta
                  </button>
                  <button
                    id={`attendance-${student.id}-late`}
                    onClick={() => handleToggleAttendance(student.id, 'late')}
                    className={`px-3 py-1.5 text-[10px] font-extrabold rounded-lg border transition-all ${
                      attendance[student.id] === 'late'
                        ? 'bg-yellow-100 border-yellow-200 text-yellow-700 shadow-sm'
                        : 'bg-white border-gray-200 text-gray-400 hover:bg-gray-50'
                    }`}
                  >
                    Atraso
                  </button>
                </div>
              </div>
            ))}
          </div>

          <button
            id="save-attendance-btn"
            onClick={handleSaveAttendance}
            className="w-full py-3 bg-green-600 hover:bg-green-700 text-white font-bold rounded-2xl shadow-md transition-all flex items-center justify-center gap-2"
          >
            {attendanceSaved ? (
              <>
                <Check className="w-4 h-4" />
                Frequência Salva!
              </>
            ) : (
              <>
                <UserCheck className="w-4 h-4" />
                Salvar Frequência
              </>
            )}
          </button>
        </div>
      )}

      {/* GRUPOS ALEATÓRIOS PANEL */}
      {activeTab === 'groups' && (
        <div className="space-y-4">
          <p className="text-xs text-gray-500">Forme equipes e grupos aleatórios em segundos para trabalhos em sala de aula.</p>
          
          <div className="flex items-center justify-between bg-gray-50 p-3 rounded-xl border border-gray-100">
            <span className="text-xs font-bold text-gray-700">Tamanho Máximo do Grupo:</span>
            <div className="flex items-center gap-2">
              <button
                id="group-dec-btn"
                onClick={() => setGroupSize(prev => Math.max(2, prev - 1))}
                className="w-8 h-8 rounded-lg border border-gray-200 bg-white font-black text-gray-600 hover:bg-gray-50 flex items-center justify-center text-sm"
              >
                -
              </button>
              <span className="font-extrabold text-sm w-4 text-center">{groupSize}</span>
              <button
                id="group-inc-btn"
                onClick={() => setGroupSize(prev => Math.min(6, prev + 1))}
                className="w-8 h-8 rounded-lg border border-gray-200 bg-white font-black text-gray-600 hover:bg-gray-50 flex items-center justify-center text-sm"
              >
                +
              </button>
            </div>
          </div>

          <button
            id="generate-groups-btn"
            onClick={handleGenerateGroups}
            className="w-full py-3 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-2xl shadow-md transition-all flex items-center justify-center gap-2"
            disabled={isShuffling}
          >
            {isShuffling ? (
              <>
                <Shuffle className="w-4 h-4 animate-spin" />
                Sorteando Alunos...
              </>
            ) : (
              <>
                <Users className="w-4 h-4" />
                Gerar Equipes Aleatórias
              </>
            )}
          </button>

          {/* Groups List display */}
          {generatedGroups.length > 0 && (
            <div className="space-y-3 pt-2">
              <div className="flex items-center gap-2 text-xs font-bold text-purple-700 bg-purple-50 p-2.5 rounded-lg">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Grupos sorteados com sucesso!</span>
              </div>
              <div className="grid grid-cols-2 gap-2 max-h-[220px] overflow-y-auto">
                {generatedGroups.map((g, idx) => (
                  <div key={idx} className="p-3 bg-purple-50/40 rounded-xl border border-purple-100 flex flex-col justify-between">
                    <span className="text-[10px] font-bold text-purple-700 uppercase">Equipe {idx + 1}</span>
                    <div className="mt-1.5 space-y-0.5">
                      {g.map((name, nameIdx) => (
                        <p key={nameIdx} className="text-xs font-semibold text-gray-800">
                          👤 {name}
                        </p>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
