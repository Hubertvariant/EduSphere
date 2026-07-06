import { useState, useEffect } from 'react';
import { Shield, Eye, Database, Check, Clock, AlertTriangle } from 'lucide-react';
import { PrivacySettings } from '../types';

interface PrivacyCenterProps {
  onClose: () => void;
}

export function PrivacyCenter({ onClose }: PrivacyCenterProps) {
  const [settings, setSettings] = useState<PrivacySettings>(() => {
    const saved = localStorage.getItem('dojo_privacy_settings');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        // use default
      }
    }
    return {
      essential: true,
      performance: true,
      functional: true,
      pupilPrivacyConsent: true,
      dataRetentionMonths: 12
    };
  });

  const [isSaved, setIsSaved] = useState(false);

  const handleToggle = (key: keyof PrivacySettings) => {
    if (key === 'essential') return; // Cannot disable essential cookies
    setSettings(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const handleRetentionChange = (months: number) => {
    setSettings(prev => ({
      ...prev,
      dataRetentionMonths: months
    }));
  };

  const handleSave = () => {
    localStorage.setItem('dojo_privacy_settings', JSON.stringify(settings));
    setIsSaved(true);
    setTimeout(() => {
      setIsSaved(false);
      onClose();
    }, 1500);
  };

  return (
    <div className="bg-white rounded-3xl p-6 max-w-2xl w-full border border-gray-100 shadow-xl max-h-[90vh] overflow-y-auto">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl">
          <Shield className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-gray-900 tracking-tight">Central de Privacidade & LGPD</h2>
          <p className="text-sm text-gray-500">Gerencie a segurança dos seus dados e o consentimento de alunos de forma transparente</p>
        </div>
      </div>

      <div className="bg-yellow-50 border border-yellow-200 rounded-2xl p-4 flex gap-3 mb-6">
        <AlertTriangle className="w-5 h-5 text-yellow-600 shrink-0 mt-0.5" />
        <div className="text-sm text-yellow-800">
          <p className="font-semibold">Proteção de Menores de Idade (GDPR / COPPA / LGPD)</p>
          <p className="mt-1">Garantimos conformidade total. Nenhuma informação pessoal ou de portfólio de crianças é exposta ou compartilhada comercialmente. Todos os dados permanecem criptografados e visíveis apenas para pais autorizados e corpo docente.</p>
        </div>
      </div>

      <div className="space-y-6">
        {/* Toggle Sections */}
        <div className="space-y-4">
          <div className="flex items-start justify-between p-4 bg-gray-50 rounded-2xl border border-gray-100">
            <div className="max-w-[80%]">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-gray-900">Cookies Necessários (Essenciais)</span>
                <span className="px-2 py-0.5 text-[10px] bg-gray-200 text-gray-700 rounded-full font-bold">Obrigatório</span>
              </div>
              <p className="text-xs text-gray-500 mt-1">Armazenam a sessão autenticada do usuário e as preferências do dashboard, além do estado da fila de sincronização offline.</p>
            </div>
            <div className="h-6 w-11 bg-blue-600 rounded-full flex items-center justify-end px-1 cursor-not-allowed opacity-60">
              <div className="w-4 h-4 bg-white rounded-full"></div>
            </div>
          </div>

          <div className="flex items-start justify-between p-4 bg-gray-50 rounded-2xl border border-gray-100">
            <div className="max-w-[80%]">
              <span className="font-semibold text-gray-900">Cookies de Desempenho & Análise</span>
              <p className="text-xs text-gray-500 mt-1">Permitem entender o engajamento e as páginas mais visitadas para otimizar os tempos de carregamento e estabilidade do app.</p>
            </div>
            <button
              id="performance-toggle"
              onClick={() => handleToggle('performance')}
              className={`h-6 w-11 rounded-full flex items-center px-1 transition-colors ${settings.performance ? 'bg-blue-600 justify-end' : 'bg-gray-300 justify-start'}`}
            >
              <div className="w-4 h-4 bg-white rounded-full shadow-sm"></div>
            </button>
          </div>

          <div className="flex items-start justify-between p-4 bg-gray-50 rounded-2xl border border-gray-100">
            <div className="max-w-[80%]">
              <span className="font-semibold text-gray-900">Cookies de Funcionalidade</span>
              <p className="text-xs text-gray-500 mt-1">Salvam o idioma selecionado para a interface e ativam o assistente de tradução automática nos chats de comunicação familiar.</p>
            </div>
            <button
              id="functional-toggle"
              onClick={() => handleToggle('functional')}
              className={`h-6 w-11 rounded-full flex items-center px-1 transition-colors ${settings.functional ? 'bg-blue-600 justify-end' : 'bg-gray-300 justify-start'}`}
            >
              <div className="w-4 h-4 bg-white rounded-full shadow-sm"></div>
            </button>
          </div>

          <div className="flex items-start justify-between p-4 bg-blue-50/50 rounded-2xl border border-blue-100">
            <div className="max-w-[80%]">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-blue-900">Consentimento de Uso de Portfólio Escolar</span>
                <span className="px-2 py-0.5 text-[10px] bg-blue-200 text-blue-800 rounded-full font-bold">Ativo</span>
              </div>
              <p className="text-xs text-blue-700/80 mt-1">Autoriza que os alunos façam upload de desenhos, áudios e textos criativos de atividades diretamente para o seu portfólio protegido e privado.</p>
            </div>
            <button
              id="pupil-consent-toggle"
              onClick={() => handleToggle('pupilPrivacyConsent')}
              className={`h-6 w-11 rounded-full flex items-center px-1 transition-colors ${settings.pupilPrivacyConsent ? 'bg-blue-600 justify-end' : 'bg-gray-300 justify-start'}`}
            >
              <div className="w-4 h-4 bg-white rounded-full shadow-sm"></div>
            </button>
          </div>
        </div>

        {/* Retention Policy */}
        <div className="border-t border-gray-100 pt-5">
          <div className="flex items-center gap-2 mb-3">
            <Clock className="w-4 h-4 text-gray-500" />
            <h3 className="font-semibold text-gray-900">Retenção e Descarte de Dados</h3>
          </div>
          <p className="text-xs text-gray-500 mb-4">Selecione o período padrão após o qual as mensagens de bate-papo antigas e registros de atividades serão excluídos automaticamente de forma segura.</p>
          <div className="flex gap-2">
            {[6, 12, 24, 0].map((months) => (
              <button
                key={months}
                id={`retention-${months}`}
                onClick={() => handleRetentionChange(months)}
                className={`flex-1 py-2 px-3 text-xs font-semibold rounded-xl border transition-all ${
                  settings.dataRetentionMonths === months
                    ? 'bg-blue-50 border-blue-200 text-blue-700 shadow-sm'
                    : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
                }`}
              >
                {months === 0 ? 'Permanente' : `${months} Meses`}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-gray-100 mt-6 pt-5">
        <p className="text-xs text-gray-400">Última atualização: Julho de 2026</p>
        <div className="flex gap-3">
          <button
            id="privacy-close-btn"
            onClick={onClose}
            className="px-4 py-2 text-sm font-semibold text-gray-500 hover:text-gray-700 rounded-xl"
          >
            Cancelar
          </button>
          <button
            id="privacy-save-btn"
            onClick={handleSave}
            className="px-5 py-2 text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-md flex items-center gap-2 transition-all min-w-[120px] justify-center"
          >
            {isSaved ? (
              <>
                <Check className="w-4 h-4" />
                Salvo!
              </>
            ) : (
              'Salvar Configs'
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
