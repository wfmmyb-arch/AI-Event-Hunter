
import React, { useState } from 'react';
import { HotEvent } from '../types';
import { ExternalLink, Zap, Info, ShieldAlert, AlertTriangle, Target, MessageSquare, Globe, ShieldCheck, Share2, Search, Link2, TrendingUp, ChevronDown, ChevronUp, Clock, Calendar, BarChart2, Activity, BookOpen, Star, BarChart3, History } from 'lucide-react';
import { BarChart, Bar, ResponsiveContainer, Cell } from 'recharts';

interface EventCardProps {
  event: HotEvent;
}

const EventCard: React.FC<EventCardProps> = ({ event }) => {
  const [expanded, setExpanded] = useState(false);
  const stocks = Array.isArray(event?.stocks) ? event.stocks : [];
  const sourceTypes = Array.isArray(event?.sourceTypes) ? event.sourceTypes : [];
  const sourceUrls = Array.isArray(event?.sourceUrls) ? event.sourceUrls : [];

  const compositeRelevance = Math.round((event.impactScore * 0.6) + (event.credibilityScore * 0.4));

  const chartData = stocks.map(s => ({
    name: s.name || 'N/A',
    relevance: s.relevance || 0,
  }));

  const getSourceIcon = (type: string) => {
    switch (type) {
      case 'Official': return <ShieldCheck size={10} className="text-blue-400" />;
      case 'Forum': return <MessageSquare size={10} className="text-amber-400" />;
      case 'Social': return <Share2 size={10} className="text-pink-400" />;
      case 'VerticalMedia': return <Globe size={10} className="text-emerald-400" />;
      default: return null;
    }
  };

  const getSourceLabel = (type: string) => {
    switch (type) {
      case 'Official': return '官方信源';
      case 'Forum': return '社区博弈';
      case 'Social': return '社交异动';
      case 'VerticalMedia': return '行业深度';
      default: return type;
    }
  };

  const getSentimentStyle = (sent: string) => {
    switch (sent) {
      case 'Bullish': return 'text-emerald-500 bg-emerald-500/10';
      case 'Bearish': return 'text-red-500 bg-red-500/10';
      default: return 'text-slate-500 bg-slate-500/10';
    }
  };

  const getSignalStyle = (signal: string) => {
    switch (signal) {
      case 'Breakout': return 'bg-sky-500/10 text-sky-400 border-sky-500/20';
      case 'Support': return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
      case 'Resistance': return 'bg-orange-500/10 text-orange-400 border-orange-500/20';
      case 'TrendFollowing': return 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20';
      case 'Overbought': return 'bg-red-500/10 text-red-400 border-red-500/20';
      default: return 'bg-slate-500/10 text-slate-400 border-slate-500/20';
    }
  };

  const getSignalLabel = (signal: string) => {
    switch (signal) {
      case 'Breakout': return '向上突破';
      case 'Support': return '支撑确认';
      case 'Resistance': return '触及阻力';
      case 'TrendFollowing': return '趋势走强';
      case 'Overbought': return '超买预警';
      case 'Consolidation': return '高位横盘';
      default: return signal;
    }
  };

  return (
    <div className="glass-panel rounded-2xl p-6 border border-slate-700/50 hover:border-sky-500/30 transition-all group flex flex-col gap-6 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-1.5 h-full bg-sky-500/40 opacity-0 group-hover:opacity-100 transition-opacity"></div>
      
      {/* 综合关联度评分展示 */}
      <div className="absolute top-6 right-6 flex flex-col items-center">
        <div className="relative flex items-center justify-center w-16 h-16">
          <svg className="w-full h-full transform -rotate-90">
            <circle cx="32" cy="32" r="28" stroke="currentColor" strokeWidth="4" fill="transparent" className="text-slate-800" />
            <circle
              cx="32" cy="32" r="28" stroke="currentColor" strokeWidth="4" fill="transparent"
              strokeDasharray={175.9}
              strokeDashoffset={175.9 - (175.9 * compositeRelevance) / 100}
              className={`${compositeRelevance > 80 ? 'text-sky-400' : compositeRelevance > 60 ? 'text-emerald-400' : 'text-slate-400'} transition-all duration-1000`}
            />
          </svg>
          <div className="absolute flex flex-col items-center justify-center">
            <span className="text-lg font-black text-white leading-none">{compositeRelevance}</span>
          </div>
        </div>
        <span className="text-[9px] font-black text-slate-500 uppercase mt-1 tracking-widest">综合关联度</span>
      </div>

      {/* 情报元数据 */}
      <div className="flex flex-wrap items-center gap-4 border-b border-slate-800/50 pb-4 pr-20">
        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1.5 px-2.5 py-1 rounded text-[10px] font-black bg-sky-500/10 text-sky-400 border border-sky-500/20 uppercase tracking-tighter">
            <History size={12} /> 昨日事件
          </span>
          <div className="h-3 w-px bg-slate-800"></div>
          {sourceTypes.map((type, i) => (
            <span key={i} className="flex items-center gap-1.5 px-2.5 py-1 rounded text-[10px] font-bold bg-slate-950 border border-slate-800 text-slate-300 uppercase">
              {getSourceIcon(type)} {getSourceLabel(type)}
            </span>
          ))}
          <div className="h-3 w-px bg-slate-800"></div>
          <span className={`px-2.5 py-1 rounded text-[10px] font-bold uppercase ${getSentimentStyle(event.sentiment || 'Neutral')}`}>
            {event.sentiment === 'Bullish' ? '看多预期' : event.sentiment === 'Bearish' ? '看空避险' : '分歧中性'}
          </span>
        </div>

        <div className="flex items-center gap-5 text-[10px] font-bold">
          <div className="text-right">
            <span className="text-slate-600 uppercase block text-[8px] mb-0.5 font-black">信源可信度</span>
            <span className={event.credibilityScore > 70 ? 'text-emerald-500' : 'text-slate-400'}>{event.credibilityScore}%</span>
          </div>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-8">
        <div className="flex-1">
          <h3 className="text-2xl font-bold text-slate-100 mb-3 group-hover:text-sky-400 transition-colors flex items-center gap-2 pr-20 md:pr-0">
            {event.title}
            <Link2 size={16} className="text-slate-700 group-hover:text-sky-500/50" />
            {compositeRelevance >= 85 && (
              <span className="flex items-center gap-1 text-[10px] bg-amber-500/20 text-amber-400 px-2 py-0.5 rounded border border-amber-500/20">
                <Star size={10} fill="currentColor" /> 核心焦点
              </span>
            )}
          </h3>
          <p className="text-slate-300 text-sm leading-relaxed mb-6 bg-slate-900/40 p-4 rounded-xl border border-slate-800/50">
            {event.summary}
          </p>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
            <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-800">
              <div className="flex items-center gap-2 text-sky-400 text-[10px] font-black uppercase mb-2">
                <Clock size={12} /> 未来趋势研判
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">{event.shortTermImpact}</p>
            </div>
            <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-800">
              <div className="flex items-center gap-2 text-emerald-400 text-[10px] font-black uppercase mb-2">
                <Activity size={12} /> 昨日盘面表现
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">{event.marketReaction}</p>
            </div>
          </div>

          <div className="bg-red-500/5 border border-red-500/10 p-4 rounded-xl">
             <div className="flex items-center gap-2 text-red-400 text-[11px] font-black mb-1 uppercase">
               <ShieldAlert size={16} /> 风险证伪场景 (INVALIDATION)
             </div>
             <p className="text-xs text-red-200/50 leading-relaxed">{event.invalidatingPoint}</p>
          </div>
        </div>
        
        <div className="w-full md:w-48 h-auto flex flex-col gap-4 shrink-0">
          <div className="flex-1 bg-slate-950/40 rounded-xl p-4 border border-slate-900 shadow-inner">
             <div className="text-[9px] text-center text-slate-600 mb-3 font-black uppercase tracking-widest">关联强度分布</div>
             <div className="h-[120px]">
               <ResponsiveContainer width="100%" height="100%">
                 <BarChart data={chartData} layout="vertical">
                   <Bar dataKey="relevance" radius={[0, 4, 4, 0]}>
                     {chartData.map((_, index) => <Cell key={`cell-${index}`} fill={index === 0 ? '#0ea5e9' : '#1e293b'} />)}
                   </Bar>
                 </BarChart>
               </ResponsiveContainer>
             </div>
          </div>
          
          <div className="bg-slate-900/80 rounded-xl p-3 border border-slate-800 flex flex-col items-center justify-center gap-1">
            <span className="text-[9px] text-slate-600 font-bold uppercase">综合权重</span>
            <span className="text-3xl font-black text-white">{event.impactScore}</span>
            <div className="w-full h-1 bg-slate-800 rounded-full mt-1 overflow-hidden">
               <div className="h-full bg-sky-500" style={{ width: `${event.impactScore}%` }}></div>
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-[10px] font-black text-slate-500 uppercase tracking-widest border-l-2 border-sky-500 pl-3">
            昨日异动关联标的 (Top Picks)
          </div>
          <button onClick={() => setExpanded(!expanded)} className="text-[10px] font-bold text-sky-400 hover:text-sky-300 flex items-center gap-1 uppercase">
            {expanded ? <><ChevronUp size={12}/> 收起标的</> : <><ChevronDown size={12}/> 展开详情 ({stocks.length})</>}
          </button>
        </div>
        
        <div className={`grid grid-cols-1 ${expanded ? 'md:grid-cols-1' : 'md:grid-cols-2'} gap-4 transition-all duration-300`}>
          {stocks.slice(0, expanded ? undefined : 2).map((stock, i) => (
            <div key={i} className="bg-slate-950/60 rounded-xl p-5 border border-slate-800 hover:border-sky-500/40 transition-all shadow-xl flex flex-col gap-4">
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-3">
                  <div className="bg-sky-500/10 p-2.5 rounded-lg border border-sky-500/20 text-sky-400">
                    <BookOpen size={18} />
                  </div>
                  <div>
                    <span className="text-[11px] text-slate-600 font-mono font-bold block">{stock.code}</span>
                    <span className="font-bold text-slate-200 text-lg">{stock.name}</span>
                  </div>
                </div>
                <div className="text-right">
                   <div className="text-emerald-400 text-[10px] font-black bg-emerald-500/10 px-2 py-1 rounded border border-emerald-500/10">
                     预估差 {stock.upsidePotential}
                   </div>
                </div>
              </div>

              {/* 行情看板风格展示 (New Feature) */}
              <div className="flex items-center gap-3 p-3 bg-slate-900 border border-slate-800 rounded-lg shadow-inner">
                <BarChart3 size={16} className="text-sky-500 shrink-0" />
                <div className="flex flex-col">
                  <span className="text-[9px] text-slate-600 font-black uppercase tracking-tighter">最新行情/收盘看板</span>
                  <span className="text-sm font-bold text-sky-100 tracking-tight">{stock.todayPerformance}</span>
                </div>
              </div>

              <div className="text-[11px] text-slate-400 leading-relaxed bg-slate-900/30 p-3 rounded-lg border border-slate-800/30">
                <div className="text-[9px] font-black text-slate-600 uppercase mb-2 flex items-center gap-1">
                  <Target size={10} /> 逻辑锚定理由
                </div>
                {stock.reason}
              </div>
              
              <div className="grid grid-cols-2 gap-3 mt-auto">
                <div className="flex items-center justify-between text-[10px] bg-slate-900/80 p-2.5 rounded border border-slate-800/50">
                   <span className="text-slate-500 font-bold">昨日资金</span>
                   <span className="text-sky-300 font-medium">{stock.capitalPosition}</span>
                </div>
                <div className="flex items-center justify-between text-[10px] bg-slate-900/80 p-2.5 rounded border border-slate-800/50">
                   <span className="text-slate-500 font-bold">参考止损</span>
                   <span className="text-red-400 font-mono font-bold">{stock.stopLoss}</span>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-800/50">
                <span className={`text-[9px] px-2 py-0.5 rounded border font-bold uppercase ${getSignalStyle(stock.technicalSignal)}`}>
                  {getSignalLabel(stock.technicalSignal)}
                </span>
                <span className="text-[9px] text-slate-700 font-mono">关联强度: {stock.relevance}%</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="pt-4 border-t border-slate-800/50 flex flex-wrap items-center justify-between gap-4">
        <div className="text-[10px] text-slate-600 flex flex-wrap items-center gap-4 font-medium">
          <span className="flex items-center gap-1.5 bg-slate-900 px-2 py-1 rounded border border-slate-800">
            <Info size={12} className="text-sky-500" /> 对标: {event.historicalAnalogy}
          </span>
          <div className="flex gap-2">
            {sourceUrls.map((url, i) => (
              <a key={i} href={url} target="_blank" rel="noreferrer" className="w-8 h-8 flex items-center justify-center rounded-lg bg-slate-900 text-slate-500 hover:text-sky-400 border border-slate-800 transition-all">
                <ExternalLink size={14} />
              </a>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-2">
           <span className="text-[9px] text-slate-700 uppercase font-black tracking-widest">AI 实时逻辑对齐完成</span>
        </div>
      </div>
    </div>
  );
};

export default EventCard;
