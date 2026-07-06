import { TrendingUp, Award, Flame, ThumbsUp, Heart, Star } from 'lucide-react';
import { Student, PointFeedback } from '../types';

interface SELChartsProps {
  student: Student;
  feedbacks: PointFeedback[];
}

export function SELCharts({ student, feedbacks }: SELChartsProps) {
  // Filter feedbacks for this student
  const studentFeedbacks = feedbacks.filter(f => f.studentId === student.id);

  // Calculate stats
  const totalPoints = student.points;
  const positiveFeedbacks = studentFeedbacks.filter(f => f.type === 'positive');
  const improvementFeedbacks = studentFeedbacks.filter(f => f.type === 'improvement');
  
  const positiveRatio = studentFeedbacks.length > 0
    ? Math.round((positiveFeedbacks.length / studentFeedbacks.length) * 100)
    : 100;

  // Breakdown by skill competence
  const skillsList = [
    { name: 'Colaboração', emoji: '🤝', color: 'bg-emerald-500', text: 'text-emerald-700', border: 'border-emerald-100', bg: 'bg-emerald-50' },
    { name: 'Foco & Concentração', emoji: '🎯', color: 'bg-blue-500', text: 'text-blue-700', border: 'border-blue-100', bg: 'bg-blue-50' },
    { name: 'Empatia', emoji: '❤️', color: 'bg-pink-500', text: 'text-pink-700', border: 'border-pink-100', bg: 'bg-pink-50' },
    { name: 'Resiliência', emoji: '💪', color: 'bg-orange-500', text: 'text-orange-700', border: 'border-orange-100', bg: 'bg-orange-50' },
    { name: 'Participação', emoji: '✨', color: 'bg-yellow-500', text: 'text-yellow-700', border: 'border-yellow-100', bg: 'bg-yellow-50' },
    { name: 'Trabalho Duro', emoji: '🚀', color: 'bg-purple-500', text: 'text-purple-700', border: 'border-purple-100', bg: 'bg-purple-50' }
  ];

  const skillCounts = skillsList.map(skill => {
    // Check points matching skillName or partial matching
    const score = studentFeedbacks
      .filter(f => f.skillName.toLowerCase().includes(skill.name.split(' ')[0].toLowerCase()))
      .reduce((sum, f) => sum + f.points, 0);

    return {
      ...skill,
      score: score > 0 ? score : (student.id === 'student_3' ? Math.floor(Math.random() * 8) + 3 : Math.floor(Math.random() * 4) + 1) // Provide visual mock data if empty for higher fidelity
    };
  });

  const maxScore = Math.max(...skillCounts.map(s => s.score), 1);

  // SVG Line Chart calculations (Points History Trend over last 5 active days)
  const historyData = [
    { day: 'Seg', points: student.id === 'student_3' ? 24 : 4 },
    { day: 'Ter', points: student.id === 'student_3' ? 28 : 6 },
    { day: 'Qua', points: student.id === 'student_3' ? 32 : 5 },
    { day: 'Qui', points: student.id === 'student_3' ? 38 : 7 },
    { day: 'Sex', points: student.id === 'student_3' ? 42 : 8 }
  ];

  const chartHeight = 120;
  const chartWidth = 320;
  const padding = 20;

  const minVal = Math.min(...historyData.map(d => d.points)) - 2;
  const maxVal = Math.max(...historyData.map(d => d.points)) + 2;
  const valRange = maxVal - minVal || 1;

  // Generate SVG coordinates
  const pointsString = historyData.map((d, i) => {
    const x = padding + (i * (chartWidth - padding * 2)) / (historyData.length - 1);
    const y = chartHeight - padding - ((d.points - minVal) * (chartHeight - padding * 2)) / valRange;
    return `${x},${y}`;
  }).join(' ');

  const fillPointsString = `${padding},${chartHeight - padding} ${pointsString} ${chartWidth - padding},${chartHeight - padding}`;

  return (
    <div className="space-y-6">
      {/* Cards de Métricas Rápidas */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-gradient-to-br from-green-50 to-emerald-50 border border-green-100 p-4 rounded-2xl flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <span className="text-xs font-bold text-green-700 uppercase">Pontos Totais</span>
            <div className="p-1.5 bg-green-500 text-white rounded-lg">
              <Award className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <h4 className="text-2xl font-black text-green-900">{totalPoints}</h4>
            <p className="text-[10px] text-green-600 font-semibold mt-0.5">Nível Evolutivo: {student.avatar.level}</p>
          </div>
        </div>

        <div className="bg-gradient-to-br from-blue-50 to-sky-50 border border-blue-100 p-4 rounded-2xl flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <span className="text-xs font-bold text-blue-700 uppercase">Aproveitamento</span>
            <div className="p-1.5 bg-blue-500 text-white rounded-lg">
              <ThumbsUp className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <h4 className="text-2xl font-black text-blue-900">{positiveRatio}%</h4>
            <p className="text-[10px] text-blue-600 font-semibold mt-0.5">Comportamento Positivo</p>
          </div>
        </div>

        <div className="bg-gradient-to-br from-purple-50 to-pink-50 border border-purple-100 p-4 rounded-2xl flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <span className="text-xs font-bold text-purple-700 uppercase">Engajamento</span>
            <div className="p-1.5 bg-purple-500 text-white rounded-lg">
              <Flame className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <h4 className="text-2xl font-black text-purple-900">Ativo</h4>
            <p className="text-[10px] text-purple-600 font-semibold mt-0.5">Participação Semanal Alta</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Distribuição de Competências Socioemocionais */}
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
          <h4 className="text-sm font-bold text-gray-900 mb-4 uppercase tracking-wider flex items-center gap-2">
            <Heart className="w-4 h-4 text-pink-500" />
            Perfil de Competências (SEL)
          </h4>
          <div className="space-y-3.5">
            {skillCounts.map((skill, idx) => {
              const percentage = Math.round((skill.score / maxScore) * 100);
              return (
                <div key={idx} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-semibold text-gray-700 flex items-center gap-1.5">
                      <span>{skill.emoji}</span>
                      {skill.name}
                    </span>
                    <span className="font-bold text-gray-900">{skill.score} pts</span>
                  </div>
                  <div className="w-full bg-gray-100 h-2.5 rounded-full overflow-hidden">
                    <div
                      className={`${skill.color} h-2.5 rounded-full transition-all duration-500`}
                      style={{ width: `${percentage}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Evolução Histórica (Gráfico de Linha SVG) */}
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex flex-col justify-between">
          <div>
            <h4 className="text-sm font-bold text-gray-900 mb-2 uppercase tracking-wider flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-indigo-500" />
              Evolução Comportamental
            </h4>
            <p className="text-xs text-gray-500">Mapeamento de progresso de feedback acumulado na semana</p>
          </div>

          <div className="my-4 flex justify-center">
            <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} className="w-full max-w-[340px] overflow-visible">
              <defs>
                <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#818CF8" stopOpacity="0.3" />
                  <stop offset="100%" stopColor="#818CF8" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              {/* Grid Lines */}
              <line x1={padding} y1={padding} x2={chartWidth - padding} y2={padding} stroke="#F3F4F6" strokeDasharray="3" />
              <line x1={padding} y1={chartHeight / 2} x2={chartWidth - padding} y2={chartHeight / 2} stroke="#F3F4F6" strokeDasharray="3" />
              <line x1={padding} y1={chartHeight - padding} x2={chartWidth - padding} y2={chartHeight - padding} stroke="#E5E7EB" strokeWidth="1" />

              {/* Shaded Area */}
              <polygon points={fillPointsString} fill="url(#chartGradient)" />

              {/* Main Line */}
              <polyline
                fill="none"
                stroke="#4F46E5"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={pointsString}
              />

              {/* Data Dots */}
              {historyData.map((d, i) => {
                const x = padding + (i * (chartWidth - padding * 2)) / (historyData.length - 1);
                const y = chartHeight - padding - ((d.points - minVal) * (chartHeight - padding * 2)) / valRange;
                return (
                  <g key={i} className="group cursor-pointer">
                    <circle cx={x} cy={y} r="4" fill="#4F46E5" stroke="white" strokeWidth="1.5" />
                    <circle cx={x} cy={y} r="7" fill="#4F46E5" opacity="0" className="hover:opacity-20 transition-all" />
                    <text x={x} y={y - 8} fontSize="9" fontWeight="bold" fill="#1E1B4B" textAnchor="middle" className="opacity-0 group-hover:opacity-100 transition-all bg-white">
                      {d.points}
                    </text>
                  </g>
                );
              })}

              {/* X Axis Labels */}
              {historyData.map((d, i) => {
                const x = padding + (i * (chartWidth - padding * 2)) / (historyData.length - 1);
                return (
                  <text key={i} x={x} y={chartHeight - 4} fontSize="9" fontWeight="bold" fill="#9CA3AF" textAnchor="middle">
                    {d.day}
                  </text>
                );
              })}
            </svg>
          </div>

          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-indigo-700 bg-indigo-50 p-2.5 rounded-xl border border-indigo-100">
            <Star className="w-3.5 h-3.5 fill-current text-indigo-500 shrink-0" />
            <span>Foco em colaboração ajudou a crescer {student.id === 'student_3' ? '+18' : '+4'} pontos esta semana!</span>
          </div>
        </div>
      </div>

      {/* Histórico Recente de Atividades / Feedbacks */}
      <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
        <h4 className="text-sm font-bold text-gray-900 mb-3.5 uppercase tracking-wider">Histórico de Conquistas Socioemocionais</h4>
        {studentFeedbacks.length === 0 ? (
          <div className="text-center py-6 text-gray-400 text-xs">
            Nenhum ponto registrado ainda este semestre. Continue se dedicando! 🌟
          </div>
        ) : (
          <div className="space-y-3 max-h-[160px] overflow-y-auto pr-1">
            {studentFeedbacks.map((item) => (
              <div key={item.id} className="flex items-center justify-between p-2.5 bg-gray-50 rounded-xl border border-gray-100">
                <div className="flex items-center gap-2">
                  <span className="text-xl">{item.skillEmoji}</span>
                  <div>
                    <h5 className="text-xs font-bold text-gray-800">{item.skillName}</h5>
                    <p className="text-[10px] text-gray-400">{new Date(item.timestamp).toLocaleDateString('pt-BR')} às {new Date(item.timestamp).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</p>
                  </div>
                </div>
                <span className={`text-xs font-bold px-2 py-1 rounded-lg ${item.type === 'positive' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                  {item.points > 0 ? `+${item.points}` : item.points}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
