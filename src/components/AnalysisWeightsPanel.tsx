'use client';

import { useState, useEffect } from 'react';
import { Settings, RefreshCw, Info, Save, Trash2, ChevronDown } from 'lucide-react';
import { AnalysisWeights, DEFAULT_WEIGHTS } from '@/lib/intelligence-engine';

interface Props {
  weights: AnalysisWeights;
  onChange: (weights: AnalysisWeights) => void;
  onApply: () => void;
  isApplying?: boolean;
}

export function AnalysisWeightsPanel({ weights, onChange, onApply, isApplying }: Props) {
  const [localWeights, setLocalWeights] = useState<AnalysisWeights>(weights);
  const [presets, setPresets] = useState<{ name: string; weights: AnalysisWeights }[]>([]);
  const [newPresetName, setNewPresetName] = useState('');
  const [showPresets, setShowPresets] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('scoutai_presets');
    if (saved) {
      try {
        setPresets(JSON.parse(saved));
      } catch (e) {
        console.error('Presets could not be loaded');
      }
    }
  }, []);

  useEffect(() => {
    setLocalWeights(weights);
  }, [weights]);

  const handleChange = (key: keyof AnalysisWeights, value: number) => {
    const newWeights = { ...localWeights, [key]: value };
    setLocalWeights(newWeights);
    onChange(newWeights);
  };

  const resetToDefault = () => {
    setLocalWeights(DEFAULT_WEIGHTS);
    onChange(DEFAULT_WEIGHTS);
  };

  const savePreset = () => {
    if (!newPresetName.trim()) return;
    const updated = [...presets.filter(p => p.name !== newPresetName), { name: newPresetName.trim(), weights: localWeights }];
    setPresets(updated);
    localStorage.setItem('scoutai_presets', JSON.stringify(updated));
    setNewPresetName('');
  };

  const loadPreset = (preset: { name: string; weights: AnalysisWeights }) => {
    setLocalWeights(preset.weights);
    onChange(preset.weights);
    setShowPresets(false);
  };

  const deletePreset = (e: React.MouseEvent, name: string) => {
    e.stopPropagation();
    const updated = presets.filter(p => p.name !== name);
    setPresets(updated);
    localStorage.setItem('scoutai_presets', JSON.stringify(updated));
  };

  const total = Object.values(localWeights).reduce((a, b) => a + b, 0);
  const isBalanced = Math.abs(total - 1.0) < 0.001;

  const fields: { key: keyof AnalysisWeights; label: string; description: string }[] = [
    { key: 'morale', label: 'Takım Morali', description: 'Son maçlardaki galibiyet/mağlubiyet serilerinin etkisi' },
    { key: 'form', label: 'Genel Form', description: 'Takımın son 5 maçtaki puan ortalaması ve gol gücü' },
    { key: 'coach', label: 'Teknik Direktör', description: 'Hocanın görev süresi, tecrübesi ve başarı oranı' },
    { key: 'giantKiller', label: 'Dev Katili (Zorluk)', description: 'Takımın ligin devlerine (top 5) karşı gösterdiği performans katsayısı' },
    { key: 'financial', label: 'Mali Sağlık', description: 'Transfer harcamaları ve lig pozisyonuna göre ekonomik durum' },
    { key: 'squad', label: 'Kadro Derinliği', description: 'Yedek kulübesi zenginliği ve alternatif oyuncu kalitesi' },
    { key: 'injury', label: 'Sakatlık Etkisi', description: 'Eksik oyuncuların ve yıldız sakatlıklarının takıma darbesi' },
    { key: 'homeAway', label: 'Saha Avantajı', description: 'Ev sahibi/deplasman performans farkları' },
    { key: 'h2h', label: 'H2H Analizi', description: 'İki takımın geçmişteki kafa kafaya maç sonuçlarının psikolojik etkisi' },
    { key: 'discipline', label: 'Disiplin/Fair-Play', description: 'Kart cezaları ve fair-play puanının etkisi' },
    { key: 'apiComparison', label: 'API İstatistik Ağırlığı', description: 'API-Football\'un hücum karşılaştırma verilerinin final tahmindeki etkisi' },
    { key: 'apiWinner', label: 'API Favori Bonusu', description: 'API-Football\'un favori gördüğü takıma verdiği ek puan (Galibiyet Bonusu)' },
  ];

  return (
    <div className="bg-gray-900 border border-gray-700 rounded-xl p-5 mb-6">
      <div className="flex flex-col gap-4 mb-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Settings size={18} className="text-blue-400" />
            <h3 className="font-bold text-white">Analiz Ağırlık Skorları (Dinamik)</h3>
          </div>
          <button
            onClick={resetToDefault}
            className="text-[10px] font-bold text-gray-500 hover:text-white uppercase tracking-wider flex items-center gap-1 transition-colors"
          >
            <RefreshCw size={10} />
            Varsayılana Dön
          </button>
        </div>

        {/* Preset Management */}
        <div className="p-3 bg-gray-800/30 rounded-lg border border-gray-800/50 space-y-3">
          <div className="flex items-center gap-2 mb-1">
            <Save size={14} className="text-blue-400" />
            <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Senaryo Kayıt ve Seçim</span>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="relative">
              <button
                onClick={() => setShowPresets(!showPresets)}
                className="w-full flex items-center justify-between bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-xs text-gray-300 hover:border-blue-500/50 hover:bg-gray-900/80 transition-all"
              >
                <div className="flex items-center gap-2">
                  <Settings size={14} className="text-blue-500" />
                  <span className="truncate">{presets.length > 0 ? 'Senaryo Seç...' : 'Kayıtlı Senaryo Yok'}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  {presets.length > 0 && (
                    <span className="bg-blue-900/50 text-blue-400 text-[9px] font-bold px-1.5 rounded-full border border-blue-800/50">
                      {presets.length}
                    </span>
                  )}
                  <ChevronDown size={14} className={`text-gray-500 transition-transform ${showPresets ? 'rotate-180' : ''}`} />
                </div>
              </button>
              
              {showPresets && presets.length > 0 && (
                <div className="absolute top-full left-0 right-0 mt-1 bg-gray-900 border border-gray-700 rounded-lg shadow-2xl z-30 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
                  <div className="max-h-48 overflow-y-auto">
                    {presets.map((p) => (
                      <div
                        key={p.name}
                        onClick={() => loadPreset(p)}
                        className="w-full flex items-center justify-between px-3 py-2.5 text-xs text-gray-300 hover:bg-blue-600/10 hover:text-white transition-colors cursor-pointer group border-b border-gray-800 last:border-0"
                      >
                        <div className="flex items-center gap-2">
                          <div className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                          <span className="font-medium">{p.name}</span>
                        </div>
                        <button
                          onClick={(e) => deletePreset(e, p.name)}
                          className="p-1 hover:bg-red-900/30 rounded text-gray-600 hover:text-red-500 transition-all opacity-0 group-hover:opacity-100"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <input
                  type="text"
                  placeholder="Yeni senaryo adı..."
                  value={newPresetName}
                  onChange={(e) => setNewPresetName(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && savePreset()}
                  className="w-full bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 transition-all"
                />
              </div>
              <button
                onClick={savePreset}
                disabled={!newPresetName.trim()}
                className="bg-blue-600 hover:bg-blue-500 disabled:bg-gray-800 disabled:text-gray-600 text-white p-2 rounded-lg shadow-lg shadow-blue-900/20 transition-all active:scale-95 group"
                title="Senaryoyu Kaydet"
              >
                <Save size={16} className="group-hover:scale-110 transition-transform" />
              </button>
            </div>
          </div>
          <div className="text-[9px] text-gray-500 italic px-1">
            * Ayarlar tarayıcınıza kaydedilir ve istediğiniz zaman tekrar yükleyebilirsiniz.
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {fields.map((field) => (
          <div key={field.key} className="space-y-1.5">
            <div className="flex justify-between items-center">
              <label className="text-[11px] font-bold text-gray-400 uppercase tracking-tight flex items-center gap-1">
                {field.label}
                <div className="group relative cursor-help">
                  <Info size={10} className="text-gray-600" />
                  <div className="absolute bottom-full left-0 mb-2 w-48 p-2 bg-gray-800 text-[10px] text-gray-300 rounded border border-gray-700 opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-10 normal-case font-normal">
                    {field.description}
                  </div>
                </div>
              </label>
              <span className="text-[11px] font-black text-blue-400">%{Math.round(localWeights[field.key] * 100)}</span>
            </div>
            <input
              type="range"
              min="0"
              max="0.5"
              step="0.01"
              value={localWeights[field.key]}
              onChange={(e) => handleChange(field.key, parseFloat(e.target.value))}
              className="w-full h-1.5 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
            />
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between pt-4 border-t border-gray-800">
        <div className="flex items-center gap-4">
          <div className="flex flex-col">
            <span className="text-[10px] text-gray-500 uppercase font-bold tracking-widest">Toplam Ağırlık</span>
            <div className="flex items-center gap-2">
              <span className={`text-lg font-black ${isBalanced ? 'text-green-400' : 'text-red-400'}`}>
                %{Math.round(total * 100)}
              </span>
              {!isBalanced && (
                <span className="text-[9px] text-red-500 font-bold bg-red-950/30 px-1.5 py-0.5 rounded border border-red-900/50">
                  TOPLAM %100 OLMALIDIR
                </span>
              )}
            </div>
          </div>
        </div>

        <button
          onClick={onApply}
          disabled={!isBalanced || isApplying}
          className={`px-6 py-2 rounded-lg text-xs font-black transition-all flex items-center gap-2 ${
            !isBalanced || isApplying
              ? 'bg-gray-800 text-gray-600 cursor-not-allowed border border-gray-700'
              : 'bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-900/40 border border-blue-500 active:scale-95'
          }`}
        >
          {isApplying ? (
            <>
              <RefreshCw size={14} className="animate-spin" />
              YENİDEN ANALİZ EDİLİYOR...
            </>
          ) : (
            <>
              <Settings size={14} />
              YENİ SKORLARLA ANALİZ YAP
            </>
          )}
        </button>
      </div>
    </div>
  );
}
