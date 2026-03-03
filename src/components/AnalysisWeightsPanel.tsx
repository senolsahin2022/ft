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
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 p-3 bg-gray-800/50 rounded-lg border border-gray-800">
          <div className="relative">
            <button
              onClick={() => setShowPresets(!showPresets)}
              className="w-full flex items-center justify-between bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-xs text-gray-300 hover:border-gray-500 transition-colors"
            >
              <div className="flex items-center gap-2">
                <Settings size={14} className="text-gray-500" />
                <span>{presets.length > 0 ? 'Kayıtlı Senaryolar' : 'Kayıtlı Senaryo Yok'}</span>
              </div>
              <ChevronDown size={14} className={`transition-transform ${showPresets ? 'rotate-180' : ''}`} />
            </button>
            
            {showPresets && presets.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-gray-900 border border-gray-700 rounded-lg shadow-2xl z-20 overflow-hidden">
                {presets.map((p) => (
                  <button
                    key={p.name}
                    onClick={() => loadPreset(p)}
                    className="w-full flex items-center justify-between px-3 py-2 text-xs text-gray-300 hover:bg-gray-800 transition-colors group"
                  >
                    <span>{p.name}</span>
                    <Trash2
                      size={12}
                      className="text-gray-600 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                      onClick={(e) => deletePreset(e, p.name)}
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-center gap-2">
            <input
              type="text"
              placeholder="Senaryo ismi..."
              value={newPresetName}
              onChange={(e) => setNewPresetName(e.target.value)}
              className="flex-1 bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-blue-500"
            />
            <button
              onClick={savePreset}
              disabled={!newPresetName.trim()}
              className="bg-blue-600/20 border border-blue-500/50 text-blue-400 p-2 rounded-lg hover:bg-blue-600 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              title="Senaryoyu Kaydet"
            >
              <Save size={16} />
            </button>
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
