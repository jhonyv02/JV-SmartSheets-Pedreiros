import React, { useState, useRef } from 'react';
import { Camera, Upload, ScanLine, Ruler, Maximize2, X, RefreshCw, Loader2, Info, Save, Trash2, Calendar, HardHat } from 'lucide-react';
import { analyzeConstructionImage } from '../services/geminiService';
import { Work, Measurement } from '../types';

interface AIMeasurementProps {
  works?: Work[];
  measurements?: Measurement[];
  onSaveMeasurement?: (measurement: Measurement) => void;
}

const AIMeasurement: React.FC<AIMeasurementProps> = ({ works = [], measurements = [], onSaveMeasurement }) => {
  const [image, setImage] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<any | null>(null);
  const [selectedWorkId, setSelectedWorkId] = useState<string>('');
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
        setResult(null); // Resetar resultado anterior
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAnalyze = async () => {
    if (!image) return;
    setAnalyzing(true);
    try {
      const data = await analyzeConstructionImage(image);
      setResult(data);
    } catch (error) {
      console.error(error);
      alert("Erro ao analisar imagem.");
    } finally {
      setAnalyzing(false);
    }
  };

  const handleSave = () => {
    if (!result || !image || !onSaveMeasurement) return;

    let workName = 'Geral';
    if (selectedWorkId) {
      const work = works.find(w => w.id === selectedWorkId);
      if (work) workName = work.name;
    }

    const newMeasurement: Measurement = {
      id: Date.now().toString(),
      workId: selectedWorkId || 'general',
      workName: workName,
      imageUrl: image,
      objectName: result.objeto,
      width: result.largura_cm,
      height: result.altura_cm,
      area: (result.largura_cm && result.altura_cm) ? (result.largura_cm * result.altura_cm) / 10000 : null,
      date: new Date().toISOString()
    };

    onSaveMeasurement(newMeasurement);
    
    // Reset for next picture immediately
    reset();
  };

  const reset = () => {
    setImage(null);
    setResult(null);
    setAnalyzing(false);
  };

  // Group measurements by work for display
  const sortedMeasurements = [...measurements].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return (
    <div className="space-y-6 pb-20 md:pb-0 h-full flex flex-col">
      <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white flex items-center gap-2">
            <ScanLine className="w-8 h-8 text-cyan-400" />
            Medidor IA
          </h2>
          <p className="text-slate-400 text-sm">Tire foto, meça e salve na obra.</p>
        </div>

        {/* Work Selector */}
        <div className="w-full md:w-64">
          <select 
            className="w-full bg-slate-900 border border-slate-700 rounded-xl p-3 text-white focus:ring-2 focus:ring-cyan-500 outline-none text-sm"
            value={selectedWorkId}
            onChange={(e) => setSelectedWorkId(e.target.value)}
          >
            <option value="">📂 Salvar em: Geral</option>
            {works.map(w => (
              <option key={w.id} value={w.id}>🏗️ {w.name}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6 flex-1 min-h-0">
        
        {/* COLUMN 1: CAMERA / ANALYSIS */}
        <div className="flex flex-col gap-6 h-full">
          {/* CAMERA AREA */}
          <div className="relative w-full bg-slate-900 rounded-2xl border-2 border-slate-800 border-dashed overflow-hidden flex flex-col items-center justify-center min-h-[350px] flex-1 group shadow-inner">
            
            {!image ? (
              <div className="text-center p-6">
                <div className="bg-slate-800 p-6 rounded-full inline-flex mb-4 group-hover:scale-110 transition-transform cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                  <Camera className="w-12 h-12 text-slate-400" />
                </div>
                <h3 className="text-lg font-bold text-white mb-2">Nova Medição</h3>
                <p className="text-slate-500 mb-6 max-w-xs mx-auto text-sm">
                  Toque para abrir a câmera
                </p>
                
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  className="hidden" 
                  accept="image/*" 
                  capture="environment"
                  onChange={handleImageUpload} 
                />
              </div>
            ) : (
              <div className="relative w-full h-full flex items-center justify-center bg-black">
                <img 
                  src={image} 
                  alt="Preview" 
                  className="max-w-full max-h-full object-contain opacity-80" 
                />
                
                {/* Overlay HUD */}
                <div className="absolute inset-0 pointer-events-none">
                  <div className="absolute top-4 left-4 border-t-2 border-l-2 border-cyan-500 w-8 h-8"></div>
                  <div className="absolute top-4 right-4 border-t-2 border-r-2 border-cyan-500 w-8 h-8"></div>
                  <div className="absolute bottom-4 left-4 border-b-2 border-l-2 border-cyan-500 w-8 h-8"></div>
                  <div className="absolute bottom-4 right-4 border-b-2 border-r-2 border-cyan-500 w-8 h-8"></div>
                  
                  {analyzing && (
                    <div className="absolute inset-0 bg-slate-900/80 flex items-center justify-center backdrop-blur-sm">
                      <div className="w-full h-1 bg-cyan-400 shadow-[0_0_15px_rgba(34,211,238,0.8)] absolute animate-scan"></div>
                      <div className="bg-black/50 px-6 py-3 rounded-full border border-cyan-500/50 flex items-center gap-3 backdrop-blur-md">
                        <Loader2 className="w-5 h-5 text-cyan-400 animate-spin" />
                        <span className="text-cyan-400 font-mono text-sm tracking-wider font-bold">CALCULANDO DIMENSÕES...</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Action Buttons Overlay */}
                {!analyzing && !result && (
                  <div className="absolute bottom-6 flex gap-4 pointer-events-auto">
                    <button 
                      onClick={reset}
                      className="bg-slate-900/90 text-white p-4 rounded-full hover:bg-slate-800 border border-slate-700 backdrop-blur-sm"
                    >
                      <X className="w-6 h-6" />
                    </button>
                    <button 
                      onClick={handleAnalyze}
                      className="bg-cyan-500 text-slate-900 px-8 py-4 rounded-full font-bold hover:bg-cyan-400 shadow-[0_0_20px_rgba(34,211,238,0.4)] flex items-center gap-2 animate-pulse"
                    >
                      <ScanLine className="w-5 h-5" /> ANALISAR AGORA
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* RESULTS PANEL (Visible only after analysis) */}
          {result && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 animate-fade-in-up shadow-lg">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <Ruler className="w-5 h-5 text-cyan-400" />
                    Medidas Encontradas
                  </h3>
                  <p className="text-slate-400 text-xs mt-1">Objeto: <strong className="text-cyan-400">{result.objeto}</strong></p>
                </div>
                <div className="px-2 py-1 bg-cyan-500/10 rounded text-cyan-400 text-xs font-mono border border-cyan-500/20">
                  {result.precisao}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 mb-4">
                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 text-center">
                  <span className="text-[10px] text-slate-500 uppercase font-bold block mb-1">Largura</span>
                  <span className="text-xl font-mono text-white">{result.largura_cm ? result.largura_cm : '--'} <span className="text-xs text-slate-500">cm</span></span>
                </div>
                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 text-center">
                  <span className="text-[10px] text-slate-500 uppercase font-bold block mb-1">Altura</span>
                  <span className="text-xl font-mono text-white">{result.altura_cm ? result.altura_cm : '--'} <span className="text-xs text-slate-500">cm</span></span>
                </div>
                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 text-center">
                  <span className="text-[10px] text-slate-500 uppercase font-bold block mb-1">Área</span>
                  <span className="text-xl font-mono text-white">{(result.largura_cm && result.altura_cm) ? ((result.largura_cm * result.altura_cm) / 10000).toFixed(2) : '--'} <span className="text-xs text-slate-500">m²</span></span>
                </div>
              </div>

              <div className="flex gap-3">
                <button 
                  onClick={reset}
                  className="flex-1 text-slate-400 hover:text-white bg-slate-800 py-3 rounded-xl text-sm font-semibold transition-colors"
                >
                  Descartar
                </button>
                <button 
                  onClick={handleSave}
                  className="flex-[2] bg-green-500 text-slate-900 hover:bg-green-400 py-3 rounded-xl text-sm font-bold shadow-lg shadow-green-500/20 flex items-center justify-center gap-2 transition-colors"
                >
                  <Save className="w-4 h-4" /> Salvar e Nova Foto
                </button>
              </div>
            </div>
          )}
        </div>

        {/* COLUMN 2: HISTORY */}
        <div className="bg-slate-900 rounded-2xl border border-slate-800 flex flex-col h-[500px] lg:h-auto overflow-hidden">
          <div className="p-4 border-b border-slate-800 bg-slate-950 flex justify-between items-center">
             <h3 className="font-bold text-white flex items-center gap-2">
               <HardHat className="w-4 h-4 text-amber-500" /> Galeria de Medidas
             </h3>
             <span className="text-xs bg-slate-800 px-2 py-1 rounded text-slate-400">{measurements.length} itens</span>
          </div>
          
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {sortedMeasurements.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-slate-500 opacity-50">
                <ScanLine className="w-12 h-12 mb-2" />
                <p className="text-sm">Nenhuma medida salva ainda.</p>
              </div>
            ) : (
              sortedMeasurements.map((m) => (
                <div key={m.id} className="bg-slate-950 border border-slate-800 rounded-xl p-3 flex gap-3 group hover:border-slate-700 transition-colors">
                  {/* Thumbnail */}
                  <div className="w-16 h-16 bg-black rounded-lg overflow-hidden flex-shrink-0 border border-slate-800">
                    <img src={m.imageUrl} alt={m.objectName} className="w-full h-full object-cover" />
                  </div>
                  
                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start">
                      <h4 className="font-bold text-white text-sm truncate">{m.objectName}</h4>
                      <span className="text-[10px] text-slate-500">{new Date(m.date).toLocaleDateString()}</span>
                    </div>
                    
                    <p className="text-xs text-amber-500 mb-1 flex items-center gap-1">
                      <HardHat className="w-3 h-3" /> {m.workName}
                    </p>

                    <div className="flex gap-2 text-xs text-slate-400 font-mono">
                      <span>L: {m.width || '-'}cm</span>
                      <span>A: {m.height || '-'}cm</span>
                      {m.area && <span className="text-cyan-500">Area: {m.area.toFixed(2)}m²</span>}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>
      
      {/* CSS for Scan Animation */}
      <style>{`
        @keyframes scan {
          0% { top: 0%; opacity: 0; }
          10% { opacity: 1; }
          90% { opacity: 1; }
          100% { top: 100%; opacity: 0; }
        }
        .animate-scan {
          animation: scan 2s linear infinite;
        }
      `}</style>
    </div>
  );
};

export default AIMeasurement;