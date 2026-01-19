
import React, { useState, useEffect } from 'react';
import { Target, ShieldCheck, Loader2, Sparkles, RefreshCw, Copy, Flame, AlertCircle, Globe, History, Calendar } from 'lucide-react';
import { AnalysisResult } from './types';
import { huntEvents } from './services/geminiService';
import EventCard from './components/EventCard';

const App: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [step, setStep] = useState<number>(0);

  const getTargetDateLabel = () => {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    return yesterday.toLocaleDateString('zh-CN', { month: 'long', day: 'numeric' });
  };

  const steps = [
    "正在通过 Google Search 深度检索昨日市场情报...",
    "正在同步 A 股各大板块异动及盘面成交数据...",
    "正在交叉审计官媒政策与突发公告一致性...",
    "正在通过金融工程模型计算标的预期差...",
    "正在过滤历史噪音，确认为【昨日】真实发生的事件...",
    "正在封装 10 条以上核心研报..."
  ];

  useEffect(() => {
    let interval: any;
    if (loading) {
      setStep(0);
      interval = setInterval(() => {
        setStep((prev) => (prev < steps.length - 1 ? prev + 1 : prev));
      }, 1500);
    }
    return () => clearInterval(interval);
  }, [loading]);

  const handleRun = async () => {
    setLoading(true);
    setError(null);
    setResult(null);
    
    try {
      const data = await huntEvents();
      setResult(data);
    } catch (err: any) {
      setError(err.message || "侦测任务中断");
    } finally {
      setLoading(false);
    }
  };

  const copyReport = () => {
    if (!result) return;
    const text = `【AI事件猎手 - 研报】\n昨日逻辑：${result.masterLogic}\n捕获信号：${result.events?.length || 0} 条。`;
    navigator.clipboard.writeText(text);
    alert("简报已复制。");
  };

  return (
    <div className="min-h-screen flex flex-col selection:bg-sky-500/30">
      <header className="border-b border-slate-800 bg-slate-950/50 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-sky-500 rounded-lg flex items-center justify-center shadow-lg shadow-sky-500/20">
              <Target className="text-white" size={20} />
            </div>
            <h1 className="text-xl font-bold tracking-tight bg-gradient-to-r from-sky-400 to-indigo-400 bg-clip-text text-transparent">
              AI事件猎手
            </h1>
          </div>
          <div className="flex items-center gap-4 text-xs font-medium text-slate-500">
            <span className="flex items-center gap-1.5 text-sky-400 bg-sky-400/10 px-2.5 py-1 rounded border border-sky-400/20">
              <History size={14} /> 昨日：{getTargetDateLabel()}
            </span>
            <span className="hidden sm:flex items-center gap-1.5"><ShieldCheck size={14} className="text-emerald-500" /> 真实性交叉审计开启</span>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto px-4 py-12 w-full">
        {!result && !loading && !error && (
          <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
            <div className="mb-8 relative w-32 h-32 rounded-full border-2 border-slate-800 flex items-center justify-center bg-slate-900 radar-scan">
              <Target size={48} className="text-sky-500 animate-pulse-slow" />
            </div>
            <h2 className="text-4xl font-extrabold mb-4 text-slate-100 tracking-tight italic">捕获昨日的预期差</h2>
            <p className="text-slate-400 max-w-lg mb-12 text-lg leading-relaxed">
              融合 Google Search 实时搜索技术，锁定昨日发生的真实异动。<br/>
              <span className="text-sky-400/80 font-bold uppercase tracking-widest text-xs">杜绝幻觉 · 锁定真实 · 标的同步</span>
            </p>
            <button onClick={handleRun} className="glow-button px-12 py-5 bg-sky-500 text-white rounded-full font-bold text-xl flex items-center gap-3">
              <Sparkles size={24} /> 开启昨日事件全量侦测
            </button>
          </div>
        )}

        {loading && (
          <div className="flex flex-col items-center justify-center min-h-[60vh]">
            <Loader2 size={80} className="text-sky-500 animate-spin mb-12" />
            <div className="space-y-4 w-full max-w-md">
              {steps.map((s, i) => (
                <div key={i} className={`flex items-center gap-3 transition-opacity duration-500 ${i <= step ? 'opacity-100' : 'opacity-20'}`}>
                  <div className={`w-2 h-2 rounded-full ${i === step ? 'bg-sky-500 animate-pulse' : 'bg-slate-700'}`} />
                  <span className={`text-sm ${i === step ? 'text-sky-400 font-medium' : 'text-slate-500'}`}>{s}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {error && !loading && (
          <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
            <div className="w-20 h-20 bg-red-500/10 rounded-full flex items-center justify-center mb-6 border border-red-500/20">
              <AlertCircle size={40} className="text-red-500" />
            </div>
            <h3 className="text-2xl font-bold text-slate-100 mb-4">情报链路同步失败</h3>
            <div className="bg-slate-900/80 border border-slate-800 p-6 rounded-2xl mb-8 max-w-lg">
              <p className="text-slate-300 text-sm">{error}</p>
            </div>
            <button onClick={handleRun} className="px-10 py-4 bg-sky-500 hover:bg-sky-400 text-white rounded-xl font-bold flex items-center gap-2">
              <RefreshCw size={20} /> 重新连接侦测
            </button>
          </div>
        )}

        {result && !loading && !error && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="glass-panel rounded-2xl p-6 border border-sky-500/20 mb-8 bg-gradient-to-br from-slate-900/50 to-sky-950/20 relative">
               <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-6 gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-sky-500/20 flex items-center justify-center text-sky-400">
                      <Flame size={24} />
                    </div>
                    <div>
                      <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">昨日市场主线逻辑复盘</h3>
                      <p className="text-lg font-bold text-slate-100">{result.masterLogic}</p>
                    </div>
                  </div>
                  <button onClick={copyReport} className="text-xs flex items-center gap-1.5 px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-slate-300 border border-slate-700 font-bold">
                    <Copy size={14} /> 复制主线简报
                  </button>
               </div>
               <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                 {result.sectors?.map((sector, idx) => (
                   <div key={idx} className="bg-slate-950/60 rounded-xl p-4 border border-slate-800">
                      <div className="flex justify-between items-center mb-2">
                        <span className="font-bold text-slate-200">{sector.name}</span>
                        <div className="flex items-center gap-1 text-[10px] text-orange-400 font-bold">
                          <Flame size={10} /> {sector.heat}
                        </div>
                      </div>
                      <p className="text-[11px] text-slate-500">{sector.logic}</p>
                   </div>
                 ))}
               </div>
            </div>

            <div className="flex items-center justify-between mb-8">
              <div className="flex flex-col">
                <h2 className="text-2xl font-bold text-slate-100 flex items-center gap-3">
                  昨日事件全量捕捉
                  <span className="text-xs bg-sky-500/10 text-sky-400 px-2 py-1 rounded border border-sky-500/20 font-bold">
                    {result.events?.length || 0} 情报信号
                  </span>
                </h2>
              </div>
              <button onClick={handleRun} className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg text-xs font-bold transition-all border border-slate-700">
                <RefreshCw size={14} /> 再次侦测
              </button>
            </div>

            <div className="grid grid-cols-1 gap-8">
              {result.events?.map((event) => (
                <EventCard key={event.id} event={event} />
              ))}
            </div>
          </div>
        )}
      </main>
      
      <footer className="border-t border-slate-900 bg-slate-950 py-10 mt-auto">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-slate-600 text-[10px] uppercase tracking-widest font-black">
             数据源: Google Search Grounding (昨日异动专项) · 严禁幻觉
          </p>
        </div>
      </footer>
    </div>
  );
};

export default App;
