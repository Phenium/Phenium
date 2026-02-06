
import React, { useState, useEffect, useMemo } from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell 
} from 'recharts';
import { 
  Project, 
  TimeEntry 
} from './types';
import { 
  ChartIcon, 
  ListIcon, 
  SettingsIcon,
  CalendarIcon
} from './components/Icons';
import { analyzeProductivity } from './services/geminiService';

// --- Componentes ---

const PheniumLogo = ({ className = "" }) => (
  <div className={`flex items-center gap-4 ${className}`}>
    {/* Ícone Geométrico baseado na imagem */}
    <div className="flex flex-col gap-0.5 opacity-80">
      <div className="flex gap-0.5">
        <div className="w-5 h-4 border border-slate-300 rounded-tl-md rounded-br-[2px]"></div>
        <div className="w-5 h-4 border border-slate-300 rounded-tr-md rounded-bl-[2px]"></div>
      </div>
      <div className="flex gap-0.5">
        <div className="w-5 h-4 border border-slate-300 rounded-bl-md rounded-tr-[2px]"></div>
        <div className="w-5 h-4 border border-slate-300 rounded-br-md rounded-tl-[2px]"></div>
      </div>
    </div>
    
    {/* Texto PHENiUM estilizado */}
    <div className="flex items-center">
      <span className="text-4xl font-light tracking-tight text-[#00334d] uppercase">PHEN</span>
      <div className="flex flex-col items-center mx-[-2px] relative top-[-2px]">
        {/* Pingo do i (mini logo quadrado) */}
        <div className="grid grid-cols-2 gap-[1px] w-[10px] mb-[2px]">
          <div className="w-[4px] h-[3px] bg-[#00334d] rounded-[1px]"></div>
          <div className="w-[4px] h-[3px] bg-[#00334d] rounded-[1px]"></div>
          <div className="w-[4px] h-[3px] bg-[#00334d] rounded-[1px]"></div>
          <div className="w-[4px] h-[3px] bg-[#00334d] rounded-[1px]"></div>
        </div>
        <span className="text-4xl font-light text-[#00334d] leading-none">i</span>
      </div>
      <span className="text-4xl font-light tracking-tight text-[#00334d] uppercase">UM</span>
    </div>
  </div>
);

const Header: React.FC<{ activeTab: string }> = ({ activeTab }) => {
  const titles: Record<string, string> = {
    dashboard: "REGISTRO DE ATIVIDADES",
    calendar: "CRONOGRAMA DE OPERAÇÕES",
    history: "REGISTROS DE NAVEGAÇÃO",
    reports: "MÉTRICAS DE DESEMPENHO",
    settings: "LOCAIS DE TRABALHO"
  };

  return (
    <header className="bg-white/95 backdrop-blur-md border-b-4 border-[#00334d] sticky top-0 z-30 px-6 py-6 shadow-sm">
      <div className="flex flex-col md:flex-row justify-between items-center max-w-7xl mx-auto gap-6">
        <PheniumLogo />
        <div className="h-8 w-[2px] bg-slate-100 hidden md:block"></div>
        <div className="text-xl font-black text-[#00334d] italic tracking-tighter">
          {titles[activeTab]}
        </div>
      </div>
    </header>
  );
};

const Navigation: React.FC<{ activeTab: string, setActiveTab: (tab: string) => void }> = ({ activeTab, setActiveTab }) => {
  const navItems = [
    { id: 'dashboard', icon: <CalendarIcon className="w-5 h-5" />, label: 'REGISTRO' },
    { id: 'calendar', icon: <div className="border-2 border-current rounded-sm p-0.5 w-5 h-5 flex items-center justify-center font-black text-[8px]">CAL</div>, label: 'CALENDÁRIO' },
    { id: 'history', icon: <ListIcon className="w-5 h-5" />, label: 'HISTÓRICO' },
    { id: 'reports', icon: <ChartIcon className="w-5 h-5" />, label: 'MÉTRICAS' },
    { id: 'settings', icon: <SettingsIcon className="w-5 h-5" />, label: 'LOCAIS' },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-[#00334d] py-2 px-6 flex justify-around items-center z-40 md:relative md:w-24 md:flex-col md:justify-start md:gap-10 md:pt-12">
      {navItems.map((item) => (
        <button
          key={item.id}
          onClick={() => setActiveTab(item.id)}
          className={`flex flex-col items-center gap-1.5 transition-all duration-300 relative group ${
            activeTab === item.id ? 'text-[#00a3da] scale-110' : 'text-slate-400 hover:text-white'
          }`}
        >
          <div className={`p-2 rounded-lg transition-all ${activeTab === item.id ? 'bg-white/10' : 'group-hover:bg-white/5'}`}>
            {item.icon}
          </div>
          <span className="text-[9px] font-black tracking-widest">{item.label}</span>
          {activeTab === item.id && (
            <div className="absolute -left-6 top-1/2 -translate-y-1/2 hidden md:block w-1.5 h-8 bg-[#00a3da] rounded-r-full shadow-[0_0_15px_rgba(0,163,218,0.5)]" />
          )}
        </button>
      ))}
    </nav>
  );
};

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [projects, setProjects] = useState<Project[]>(() => {
    const saved = localStorage.getItem('chrono_projects');
    return saved ? JSON.parse(saved) : [{ id: 'p1', clientId: '1', name: 'Escritório Principal', color: '#00334d', hourlyRate: 120 }];
  });
  const [entries, setEntries] = useState<TimeEntry[]>(() => {
    const saved = localStorage.getItem('chrono_entries');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedProjectId, setSelectedProjectId] = useState(projects[0]?.id || '');
  const [entryDesc, setEntryDesc] = useState('');
  const [durationHours, setDurationHours] = useState('1');
  const [durationMinutes, setDurationMinutes] = useState('0');

  const [viewDate, setViewDate] = useState(new Date());
  const [selectedDayDetail, setSelectedDayDetail] = useState<{day: number, dateStr: string} | null>(null);

  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);
  const [editProjectName, setEditProjectName] = useState('');
  const [editProjectRate, setEditProjectRate] = useState('');

  const [editingEntryId, setEditingEntryId] = useState<string | null>(null);
  const [editEntryProjectId, setEditEntryProjectId] = useState('');
  const [editEntryDesc, setEditEntryDesc] = useState('');
  const [editEntryDate, setEditEntryDate] = useState('');
  const [editEntryHours, setEditEntryHours] = useState('');
  const [editEntryMinutes, setEditEntryMinutes] = useState('');

  useEffect(() => { localStorage.setItem('chrono_projects', JSON.stringify(projects)); }, [projects]);
  useEffect(() => { localStorage.setItem('chrono_entries', JSON.stringify(entries)); }, [entries]);

  useEffect(() => {
    if (projects.length > 0 && (!selectedProjectId || !projects.find(p => p.id === selectedProjectId))) {
      setSelectedProjectId(projects[0].id);
    }
  }, [projects, selectedProjectId]);

  const addManualEntry = (dateOverride?: string) => {
    if (!selectedProjectId || !entryDesc) {
      alert("Por favor, especifique o local e a descrição da tarefa.");
      return;
    }

    const hours = parseFloat(durationHours) || 0;
    const minutes = parseFloat(durationMinutes) || 0;
    const totalMs = (hours * 3600000) + (minutes * 60000);

    if (totalMs <= 0) {
      alert("A duração deve ser maior que zero.");
      return;
    }

    const dateToUse = dateOverride || selectedDate;
    const dateObj = new Date(dateToUse);
    dateObj.setHours(12, 0, 0, 0); 
    
    const newEntry: TimeEntry = {
      id: Math.random().toString(36).substring(7),
      projectId: selectedProjectId,
      description: entryDesc,
      startTime: dateObj.getTime(),
      endTime: dateObj.getTime() + totalMs,
      isManual: true
    };

    setEntries(prev => [...prev, newEntry]);
    setEntryDesc('');
    setDurationHours('1');
    setDurationMinutes('0');
    if (!dateOverride) alert("Registro enviado ao sistema.");
  };

  const deleteEntry = (id: string) => {
    setEntries(prev => prev.filter(e => e.id !== id));
  };

  const addWorkplace = () => {
    const name = prompt("Nome do Local de Trabalho:");
    if (!name) return;
    const rateStr = prompt("Custo/Hora (R$):", "0");
    const rate = rateStr ? parseFloat(rateStr) : 0;
    const color = '#' + Math.floor(Math.random()*16777215).toString(16).padStart(6, '0');
    
    const newProj: Project = { 
      id: Math.random().toString(36).substring(7), 
      clientId: '1', 
      name, 
      color, 
      hourlyRate: rate 
    };
    
    setProjects(prev => [...prev, newProj]);
  };

  const startEditingWorkplace = (project: Project) => {
    setEditingProjectId(project.id);
    setEditProjectName(project.name);
    setEditProjectRate(project.hourlyRate.toString());
  };

  const saveWorkplaceEdit = () => {
    if (!editingProjectId) return;
    setProjects(prev => prev.map(p => 
      p.id === editingProjectId 
        ? { ...p, name: editProjectName, hourlyRate: parseFloat(editProjectRate) || 0 }
        : p
    ));
    setEditingProjectId(null);
  };

  const startEditingEntry = (entry: TimeEntry) => {
    const d = new Date(entry.startTime);
    const dateStr = d.toISOString().split('T')[0];
    const durationMs = (entry.endTime || entry.startTime) - entry.startTime;
    const totalMinutes = Math.floor(durationMs / 60000);
    const h = Math.floor(totalMinutes / 60);
    const m = totalMinutes % 60;

    setEditingEntryId(entry.id);
    setEditEntryProjectId(entry.projectId);
    setEditEntryDesc(entry.description);
    setEditEntryDate(dateStr);
    setEditEntryHours(h.toString());
    setEditEntryMinutes(m.toString());
  };

  const saveEntryEdit = () => {
    if (!editingEntryId) return;

    const h = parseFloat(editEntryHours) || 0;
    const m = parseFloat(editEntryMinutes) || 0;
    const totalMs = (h * 3600000) + (m * 60000);

    const dateObj = new Date(editEntryDate);
    dateObj.setHours(12, 0, 0, 0);

    setEntries(prev => prev.map(e => 
      e.id === editingEntryId
        ? { 
            ...e, 
            projectId: editEntryProjectId, 
            description: editEntryDesc, 
            startTime: dateObj.getTime(), 
            endTime: dateObj.getTime() + totalMs 
          }
        : e
    ));
    setEditingEntryId(null);
  };

  const formatDurationFromMs = (ms: number) => {
    const minutesTotal = Math.floor(ms / (1000 * 60));
    const hours = Math.floor(minutesTotal / 60);
    const minutes = minutesTotal % 60;
    return `${hours}h ${minutes}m`;
  };

  const calendarDays = useMemo(() => {
    const year = viewDate.getFullYear();
    const month = viewDate.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const totalDays = new Date(year, month + 1, 0).getDate();
    
    const days = [];
    const emptyDays = firstDay === 0 ? 6 : firstDay - 1;
    for (let i = 0; i < emptyDays; i++) {
      days.push(null);
    }
    for (let i = 1; i <= totalDays; i++) {
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(i).padStart(2, '0')}`;
      const dayEntries = entries.filter(e => {
        const d = new Date(e.startTime);
        return d.getFullYear() === year && d.getMonth() === month && d.getDate() === i;
      });
      const totalMs = dayEntries.reduce((acc, e) => acc + (e.endTime! - e.startTime), 0);
      days.push({ day: i, totalMs, dateStr, entries: dayEntries });
    }
    return days;
  }, [viewDate, entries]);

  const changeMonth = (offset: number) => {
    const newDate = new Date(viewDate);
    newDate.setMonth(newDate.getMonth() + offset);
    setViewDate(newDate);
  };

  const stats = useMemo(() => {
    const now = new Date();
    const todayStr = now.toISOString().split('T')[0];
    const todayEntries = entries.filter(e => new Date(e.startTime).toISOString().split('T')[0] === todayStr);
    const todayTime = todayEntries.reduce((acc, e) => acc + (e.endTime! - e.startTime), 0);
    
    const weekStart = new Date();
    weekStart.setDate(weekStart.getDate() - 7);
    const weekEntries = entries.filter(e => e.startTime >= weekStart.getTime());
    const weekTime = weekEntries.reduce((acc, e) => acc + (e.endTime! - e.startTime), 0);

    const earnings = entries.reduce((acc, e) => {
      const p = projects.find(proj => proj.id === e.projectId);
      const hours = (e.endTime! - e.startTime) / (1000 * 60 * 60);
      return acc + (hours * (p?.hourlyRate || 0));
    }, 0);

    const totalLoggedTime = entries.reduce((acc, e) => acc + ((e.endTime || e.startTime) - e.startTime), 0);

    return { today: todayTime, week: weekTime, earnings, totalLoggedTime };
  }, [entries, projects]);

  const chartData = useMemo(() => {
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      return d.toLocaleDateString('pt-BR', { weekday: 'short' });
    });
    return last7Days.map((day, idx) => {
      const targetDate = new Date();
      targetDate.setDate(targetDate.getDate() - (6 - idx));
      targetDate.setHours(0, 0, 0, 0);
      const nextDate = new Date(targetDate);
      nextDate.setDate(nextDate.getDate() + 1);
      const dayEntries = entries.filter(e => e.startTime >= targetDate.getTime() && e.startTime < nextDate.getTime());
      const hours = dayEntries.reduce((acc, e) => acc + (e.endTime! - e.startTime), 0) / (1000 * 60 * 60);
      return { name: day.toUpperCase(), hours: parseFloat(hours.toFixed(1)) };
    });
  }, [entries]);

  const pieData = useMemo(() => {
    const projectTotals: Record<string, number> = {};
    entries.forEach(e => {
      const hours = (e.endTime! - e.startTime) / (1000 * 60 * 60);
      projectTotals[e.projectId] = (projectTotals[e.projectId] || 0) + hours;
    });
    return projects.map(p => ({
      name: p.name,
      value: parseFloat((projectTotals[p.id] || 0).toFixed(1)),
      color: p.color
    })).filter(d => d.value > 0);
  }, [entries, projects]);

  return (
    <div className="min-h-screen flex flex-col md:flex-row pb-20 md:pb-0">
      <Navigation activeTab={activeTab} setActiveTab={setActiveTab} />
      
      <main className="flex-1 flex flex-col max-w-7xl mx-auto w-full overflow-y-auto">
        <Header activeTab={activeTab} />
        
        <div className="p-4 md:p-10 space-y-8">
          
          {/* Aba Registro */}
          {activeTab === 'dashboard' && (
            <div className="space-y-8 max-w-4xl mx-auto">
              <div className="technical-card rounded-xl p-8 md:p-10 relative overflow-hidden border-t-4 border-[#00334d]">
                <div className="absolute top-2 right-2 opacity-10">
                  <ChartIcon className="w-20 h-20 text-[#00334d]" />
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-6">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-[#00334d] uppercase tracking-[0.3em]">Data da Operação</label>
                      <input 
                        type="date"
                        value={selectedDate}
                        onChange={(e) => setSelectedDate(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 text-[#00334d] text-lg font-bold rounded-lg focus:border-[#00a3da] outline-none p-4 transition-all shadow-inner"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-[#00334d] uppercase tracking-[0.3em]">Local de Trabalho</label>
                      <select 
                        value={selectedProjectId}
                        onChange={(e) => setSelectedProjectId(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 text-[#00334d] text-lg font-bold rounded-lg focus:border-[#00a3da] outline-none p-4 transition-all shadow-inner"
                      >
                        {projects.map(p => (
                          <option key={p.id} value={p.id}>{p.name}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="space-y-6">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-[#00334d] uppercase tracking-[0.3em]">Tempo de Missão</label>
                      <div className="flex gap-4">
                        <div className="flex-1">
                          <input 
                            type="number" min="0" placeholder="Hrs"
                            value={durationHours}
                            onChange={(e) => setDurationHours(e.target.value)}
                            className="w-full bg-slate-50 border border-slate-200 text-[#00334d] text-lg font-bold rounded-lg focus:border-[#00a3da] outline-none p-4 shadow-inner"
                          />
                        </div>
                        <div className="flex-1">
                          <input 
                            type="number" min="0" max="59" placeholder="Min"
                            value={durationMinutes}
                            onChange={(e) => setDurationMinutes(e.target.value)}
                            className="w-full bg-slate-50 border border-slate-200 text-[#00334d] text-lg font-bold rounded-lg focus:border-[#00a3da] outline-none p-4 shadow-inner"
                          />
                        </div>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-[#00334d] uppercase tracking-[0.3em]">Descrição Técnica</label>
                      <input 
                        type="text" placeholder="O QUE FOI EXECUTADO?" 
                        value={entryDesc}
                        onChange={(e) => setEntryDesc(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 text-[#00334d] text-lg font-bold rounded-lg focus:border-[#00a3da] outline-none p-4 shadow-inner"
                      />
                    </div>
                  </div>
                  <div className="md:col-span-2 pt-4">
                    <button 
                      onClick={() => addManualEntry()}
                      className="w-full bg-[#00334d] text-white font-black py-5 rounded-lg hover:bg-[#002b3d] transition-all shadow-md flex justify-center items-center gap-3 uppercase tracking-[0.2em] text-sm"
                    >
                      SUBMETER REGISTRO
                    </button>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                  { label: "Operação Hoje", val: formatDurationFromMs(stats.today), color: "text-[#00334d]" },
                  { label: "Últimos 7 Dias", val: formatDurationFromMs(stats.week), color: "text-[#00334d]" },
                  { label: "Receita Acumulada", val: `R$ ${stats.earnings.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`, color: "text-[#00a3da]" }
                ].map((s, idx) => (
                  <div key={idx} className="technical-card p-6 rounded-xl border-l-4 border-[#00a3da]">
                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">{s.label}</p>
                    <p className={`text-3xl font-black tracking-tight ${s.color}`}>{s.val}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Aba Calendário */}
          {activeTab === 'calendar' && (
            <div className="space-y-6 max-w-5xl mx-auto">
              <div className="flex justify-between items-center technical-card p-6 rounded-xl border-b-2 border-[#00a3da]">
                <button onClick={() => changeMonth(-1)} className="p-2 text-[#00334d] hover:bg-slate-100 rounded-lg font-black uppercase tracking-widest text-xs">Anterior</button>
                <h2 className="text-2xl font-black text-[#00334d] uppercase tracking-tighter">
                  {viewDate.toLocaleString('pt-BR', { month: 'long', year: 'numeric' }).toUpperCase()}
                </h2>
                <button onClick={() => changeMonth(1)} className="p-2 text-[#00334d] hover:bg-slate-100 rounded-lg font-black uppercase tracking-widest text-xs">Próximo</button>
              </div>

              <div className="grid grid-cols-7 gap-2">
                {['SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SAB', 'DOM'].map(d => (
                  <div key={d} className="text-center text-[10px] font-black text-[#00334d] uppercase tracking-widest py-2">
                    {d}
                  </div>
                ))}
                {calendarDays.map((dayObj, idx) => (
                  <button 
                    key={idx} 
                    disabled={!dayObj}
                    onClick={() => dayObj && setSelectedDayDetail(dayObj)}
                    className={`min-h-[120px] p-3 technical-card rounded-xl flex flex-col justify-between transition-all group relative ${dayObj ? 'hover:border-[#00a3da] hover:shadow-lg' : 'opacity-0'}`}
                  >
                    {dayObj && (
                      <>
                        <span className={`text-sm font-black ${dayObj.totalMs > 0 ? 'text-[#00a3da]' : 'text-slate-400'}`}>{dayObj.day}</span>
                        {dayObj.totalMs > 0 && (
                          <div className="mt-2 bg-[#00334d] text-white text-[9px] font-black px-2 py-1 rounded-sm self-end">
                            {formatDurationFromMs(dayObj.totalMs).replace('h', 'H')}
                          </div>
                        )}
                      </>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Aba Histórico */}
          {activeTab === 'history' && (
            <div className="space-y-6 max-w-6xl mx-auto">
              <div className="flex justify-between items-end px-2">
                <h2 className="text-3xl font-black text-[#00334d] uppercase tracking-tighter">DIÁRIO DE MISSÃO</h2>
                <div className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em]">SISTEMA DE ARQUIVOS TÉCNICOS</div>
              </div>

              <div className="technical-card p-6 rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-2 h-full bg-[#00a3da]"></div>
                <div>
                   <h3 className="text-[10px] font-black text-[#00a3da] uppercase tracking-[0.3em] mb-1">Status de Operação Acumulado</h3>
                   <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">Soma de todos os ciclos ativos</p>
                </div>
                <div className="flex flex-col md:items-end">
                   <p className="text-4xl font-black text-[#00334d] tracking-tighter">
                     {formatDurationFromMs(stats.totalLoggedTime)}
                   </p>
                </div>
              </div>

              <div className="technical-card rounded-xl overflow-hidden">
                <table className="w-full text-left">
                  <thead className="bg-[#00334d] text-white">
                    <tr>
                      <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest">Local / Data</th>
                      <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest">Descrição</th>
                      <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest">Tempo</th>
                      <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-right">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {[...entries].sort((a,b) => b.startTime - a.startTime).map(entry => (
                      <tr key={entry.id} className="hover:bg-slate-50 transition-colors">
                        {editingEntryId === entry.id ? (
                          <td colSpan={4} className="p-6 bg-slate-50">
                            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                              <select 
                                value={editEntryProjectId}
                                onChange={(e) => setEditEntryProjectId(e.target.value)}
                                className="w-full border border-slate-300 p-2 rounded text-xs font-bold text-[#00334d]"
                              >
                                {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                              </select>
                              <input 
                                type="text" 
                                value={editEntryDesc}
                                onChange={(e) => setEditEntryDesc(e.target.value)}
                                className="w-full border border-slate-300 p-2 rounded text-xs font-bold text-[#00334d]"
                              />
                              <div className="flex gap-2">
                                <input type="number" value={editEntryHours} onChange={(e) => setEditEntryHours(e.target.value)} className="w-12 border border-slate-300 p-2 rounded text-xs font-bold" />
                                <input type="number" value={editEntryMinutes} onChange={(e) => setEditEntryMinutes(e.target.value)} className="w-12 border border-slate-300 p-2 rounded text-xs font-bold" />
                              </div>
                              <div className="flex gap-2">
                                <button onClick={saveEntryEdit} className="bg-[#00a3da] text-white text-[9px] font-black px-4 py-2 rounded">SALVAR</button>
                                <button onClick={() => setEditingEntryId(null)} className="bg-slate-300 text-slate-700 text-[9px] font-black px-4 py-2 rounded">CANCELAR</button>
                              </div>
                            </div>
                          </td>
                        ) : (
                          <>
                            <td className="px-6 py-4">
                              <span className="text-[10px] font-black text-[#00334d] uppercase block mb-1">
                                {projects.find(p => p.id === entry.projectId)?.name}
                              </span>
                              <span className="text-[9px] text-slate-400 font-bold">{new Date(entry.startTime).toLocaleDateString()}</span>
                            </td>
                            <td className="px-6 py-4 text-sm font-bold text-slate-600">{entry.description}</td>
                            <td className="px-6 py-4 font-black text-[#00a3da]">{formatDurationFromMs((entry.endTime || entry.startTime) - entry.startTime)}</td>
                            <td className="px-6 py-4 text-right">
                               <button onClick={() => startEditingEntry(entry)} className="text-[#00a3da] mr-4 text-[10px] font-black">EDITAR</button>
                               <button onClick={() => deleteEntry(entry.id)} className="text-red-400 text-[10px] font-black">REMOVER</button>
                            </td>
                          </>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Aba Ajustes */}
          {activeTab === 'settings' && (
            <div className="max-w-4xl mx-auto space-y-12">
              <section className="space-y-6">
                <div className="flex justify-between items-end">
                  <h3 className="text-2xl font-black text-[#00334d] uppercase tracking-tighter">Locais de Trabalho</h3>
                  <button 
                    onClick={addWorkplace}
                    className="bg-[#00334d] text-white text-[10px] font-black px-6 py-3 rounded-lg hover:shadow-lg transition-all"
                  >
                    + NOVO LOCAL
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {projects.map(p => (
                    <div key={p.id} className="technical-card p-6 rounded-xl border-l-4 transition-all hover:shadow-md" style={{ borderLeftColor: p.color }}>
                      {editingProjectId === p.id ? (
                        <div className="w-full flex flex-col gap-4">
                           <div className="space-y-1">
                             <label className="text-[8px] font-black text-[#00334d] uppercase">Nome</label>
                             <input 
                               type="text" 
                               value={editProjectName} 
                               onChange={(e) => setEditProjectName(e.target.value)} 
                               className="w-full border-b border-[#00334d] outline-none font-bold text-sm bg-transparent" 
                             />
                           </div>
                           <div className="space-y-1">
                             <label className="text-[8px] font-black text-[#00334d] uppercase">Custo/Hora (R$)</label>
                             <input 
                               type="number" 
                               value={editProjectRate} 
                               onChange={(e) => setEditProjectRate(e.target.value)} 
                               className="w-full border-b border-[#00334d] outline-none font-bold text-sm bg-transparent" 
                             />
                           </div>
                           <div className="flex gap-2 justify-end pt-2">
                             <button onClick={saveWorkplaceEdit} className="text-[#00a3da] font-black text-xs uppercase">Confirmar</button>
                             <button onClick={() => setEditingProjectId(null)} className="text-slate-400 font-black text-xs uppercase">Cancelar</button>
                           </div>
                        </div>
                      ) : (
                        <div className="flex items-center justify-between w-full">
                          <div className="flex items-center gap-4">
                            <div className="w-4 h-4 rounded-sm" style={{ backgroundColor: p.color }}></div>
                            <div>
                               <p className="font-black text-[#00334d] uppercase text-sm">{p.name}</p>
                               <p className="text-[10px] font-bold text-slate-400">R$ {p.hourlyRate.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}/h</p>
                            </div>
                          </div>
                          <div className="flex gap-3">
                            <button onClick={() => startEditingWorkplace(p)} className="text-[#00a3da] font-black text-[9px] hover:underline">EDITAR</button>
                            <button onClick={() => { if(confirm('Excluir este local?')) setProjects(projects.filter(proj => proj.id !== p.id)) }} className="text-red-300 font-black text-[9px] hover:text-red-500">REMOVER</button>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
