import { useState } from 'react';
import { Database, ArrowRight, RefreshCw, CheckCircle, HelpCircle, Import, ShieldAlert } from 'lucide-react';

interface LMSIntegrationProps {
  onImportSuccess: (importedStudents: any[], className: string) => void;
}

export function LMSIntegration({ onImportSuccess }: LMSIntegrationProps) {
  const [lmsType, setLmsType] = useState<'moodle' | 'canvas'>('canvas');
  const [apiUrl, setApiUrl] = useState('');
  const [apiToken, setApiToken] = useState('');
  const [selectedCourse, setSelectedCourse] = useState('course_sci_101');
  const [syncState, setSyncState] = useState<'idle' | 'connecting' | 'fetching' | 'success'>('idle');
  const [syncProgress, setSyncProgress] = useState(0);

  const MOODLE_COURSES = [
    { id: 'course_sci_101', name: '7º Ano A - Ciências Biológicas', studentsCount: 5 },
    { id: 'course_art_202', name: '8º Ano B - Expressão Artística', studentsCount: 4 },
    { id: 'course_math_101', name: '6º Ano C - Raciocínio Lógico', studentsCount: 6 }
  ];

  const MOCK_IMPORTED_STUDENTS: Record<string, string[]> = {
    course_sci_101: ['Gustavo Ramos', 'Letícia Costa', 'Juliana Santos', 'Matheus Oliveira', 'Guilherme Silva'],
    course_art_202: ['Sophia Andrade', 'Felipe Santos', 'Melissa Ramos', 'Enzo Gabriel'],
    course_math_101: ['Alice Sousa', 'Pedro Arthur', 'Ana Clara', 'Bernardo Lima', 'Giovanna Rocha', 'Lucas Gabriel']
  };

  const handleStartSync = () => {
    if (!apiUrl || !apiToken) {
      alert('Por favor, preencha o Endpoint da API e o Token de Acesso.');
      return;
    }

    setSyncState('connecting');
    setSyncProgress(15);

    // Simulated sync pipeline stages
    setTimeout(() => {
      setSyncState('fetching');
      setSyncProgress(55);
    }, 1200);

    setTimeout(() => {
      setSyncProgress(90);
    }, 2200);

    setTimeout(() => {
      setSyncProgress(100);
      setSyncState('success');

      // Formulate students
      const names = MOCK_IMPORTED_STUDENTS[selectedCourse] || [];
      const formatted = names.map((name, idx) => ({
        id: `imported_${Date.now()}_${idx}`,
        name,
        points: 0,
        parentEmail: `parent.${name.toLowerCase().replace(/\s+/g, '')}@email.com`,
        parentName: `Responsável de ${name}`,
        avatar: {
          bodyColor: ['#4CAF50', '#2196F3', '#9C27B0', '#FF9800', '#FFEB3B', '#E91E63'][idx % 6],
          eyes: (idx % 3) + 1,
          mouth: ['smile', 'fangs', 'open', 'flat'][idx % 4],
          horns: idx % 3,
          accessory: ['none', 'sunglasses', 'crown', 'party'][idx % 4],
          level: 1
        }
      }));

      const courseName = MOODLE_COURSES.find(c => c.id === selectedCourse)?.name || 'Nova Turma LMS';
      onImportSuccess(formatted, courseName);
    }, 3200);
  };

  const handleReset = () => {
    setSyncState('idle');
    setSyncProgress(0);
    setApiUrl('');
    setApiToken('');
  };

  return (
    <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-lg">
      <div className="flex items-center gap-3 mb-5">
        <div className="p-3 bg-indigo-50 text-indigo-600 rounded-2xl">
          <Database className="w-6 h-6" />
        </div>
        <div>
          <h3 className="text-xl font-bold text-gray-900 tracking-tight">Sincronização com LMS Corporativos</h3>
          <p className="text-xs text-gray-500">Importe alunos, turmas e notas diretamente do Moodle ou Canvas</p>
        </div>
      </div>

      {syncState === 'idle' && (
        <div className="space-y-4">
          <div className="flex gap-2">
            <button
              id="lms-canvas-tab"
              onClick={() => setLmsType('canvas')}
              className={`flex-1 py-3 px-4 font-bold rounded-2xl text-sm border flex items-center justify-center gap-2 transition-all ${
                lmsType === 'canvas'
                  ? 'bg-indigo-50 border-indigo-200 text-indigo-700 shadow-sm'
                  : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
              }`}
            >
              <Import className="w-4 h-4" />
              Canvas LMS
            </button>
            <button
              id="lms-moodle-tab"
              onClick={() => setLmsType('moodle')}
              className={`flex-1 py-3 px-4 font-bold rounded-2xl text-sm border flex items-center justify-center gap-2 transition-all ${
                lmsType === 'moodle'
                  ? 'bg-indigo-50 border-indigo-200 text-indigo-700 shadow-sm'
                  : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
              }`}
            >
              <RefreshCw className="w-4 h-4" />
              Moodle API
            </button>
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">API ENDPOINT / URL DA INSTITUIÇÃO</label>
              <input
                id="lms-api-url"
                type="text"
                placeholder={lmsType === 'canvas' ? 'https://canvas.instituicao.edu/api/v1' : 'https://moodle.instituicao.edu/webservice/rest/server.php'}
                value={apiUrl}
                onChange={e => setApiUrl(e.target.value)}
                className="w-full text-sm px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">TOKEN DE ACESSO DO DESENVOLVEDOR</label>
              <input
                id="lms-api-token"
                type="password"
                placeholder="Insira sua Chave de API ou Token LTI"
                value={apiToken}
                onChange={e => setApiToken(e.target.value)}
                className="w-full text-sm px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">SELECIONE O CURSO DISPONÍVEL</label>
              <select
                id="lms-course-select"
                value={selectedCourse}
                onChange={e => setSelectedCourse(e.target.value)}
                className="w-full text-sm px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              >
                {MOODLE_COURSES.map(course => (
                  <option key={course.id} value={course.id}>
                    {course.name} ({course.studentsCount} alunos listados)
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="bg-indigo-50 border border-indigo-100 rounded-2xl p-4 flex gap-3 text-xs text-indigo-800">
            <ShieldAlert className="w-5 h-5 text-indigo-600 shrink-0" />
            <div>
              <p className="font-bold mb-0.5">Segurança de Credenciais</p>
              <p>O token inserido é processado de forma criptografada temporariamente em sua sessão e nunca é persistido ou compartilhado com terceiros.</p>
            </div>
          </div>

          <button
            id="lms-sync-btn"
            onClick={handleStartSync}
            className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-2xl shadow-md flex items-center justify-center gap-2 transition-all hover:scale-[1.01]"
          >
            Sincronizar Agora
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {(syncState === 'connecting' || syncState === 'fetching') && (
        <div className="py-8 flex flex-col items-center justify-center text-center">
          <RefreshCw className="w-10 h-10 text-indigo-600 animate-spin mb-4" />
          <h4 className="font-bold text-gray-900 text-lg">
            {syncState === 'connecting' ? 'Conectando ao Servidor...' : 'Importando Lista de Alunos...'}
          </h4>
          <p className="text-xs text-gray-500 mt-1 max-w-xs">
            {syncState === 'connecting'
              ? `Estabelecendo conexão segura via LTI 1.3 com ${lmsType === 'canvas' ? 'Canvas' : 'Moodle'}...`
              : 'Verificando matrículas, emails dos pais e gerando avatares personalizados...'}
          </p>

          <div className="w-full bg-gray-100 rounded-full h-2.5 max-w-xs mt-6 overflow-hidden">
            <div
              className="bg-indigo-600 h-2.5 rounded-full transition-all duration-300"
              style={{ width: `${syncProgress}%` }}
            ></div>
          </div>
          <span className="text-xs font-bold text-indigo-700 mt-2">{syncProgress}% concluído</span>
        </div>
      )}

      {syncState === 'success' && (
        <div className="py-6 flex flex-col items-center justify-center text-center">
          <CheckCircle className="w-14 h-14 text-green-500 mb-4 animate-bounce" />
          <h4 className="font-bold text-gray-900 text-xl">Sincronização Concluída!</h4>
          <p className="text-sm text-gray-600 mt-2 max-w-md">
            Parabéns! Importamos com sucesso a turma <span className="font-bold text-indigo-700">
              {MOODLE_COURSES.find(c => c.id === selectedCourse)?.name}
            </span> com <span className="font-bold text-green-600">{MOCK_IMPORTED_STUDENTS[selectedCourse]?.length} novos alunos</span>!
          </p>
          <p className="text-xs text-gray-500 mt-1">Todos os avatares evolutivos foram gerados dinamicamente.</p>

          <div className="flex gap-3 mt-6 w-full">
            <button
              id="lms-sync-again-btn"
              onClick={handleReset}
              className="flex-1 py-2 px-4 border border-gray-200 hover:bg-gray-50 text-gray-700 font-bold text-sm rounded-xl transition-all"
            >
              Sincronizar Outro
            </button>
            <button
              id="lms-finish-btn"
              onClick={() => {
                setSyncState('idle');
                setSyncProgress(0);
              }}
              className="flex-1 py-2 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm rounded-xl transition-all"
            >
              Concluído
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
