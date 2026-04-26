import { useEffect, useState, useCallback } from 'react';
import axios from 'axios';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, PieChart, Pie } from 'recharts';

const API = 'http://localhost:5000';
const STAGES = ['Not Started','In Progress','DRC','LVS','Review','Completed'];
const STAGE_CFG = {
  'Not Started': { color:'#64748b', glow:'rgba(100,116,139,0.3)', icon:'○' },
  'In Progress': { color:'#38bdf8', glow:'rgba(56,189,248,0.3)',  icon:'◎' },
  'DRC':         { color:'#fb923c', glow:'rgba(251,146,60,0.3)',  icon:'◈' },
  'LVS':         { color:'#a78bfa', glow:'rgba(167,139,250,0.3)', icon:'◇' },
  'Review':      { color:'#f472b6', glow:'rgba(244,114,182,0.3)', icon:'◉' },
  'Completed':   { color:'#34d399', glow:'rgba(52,211,153,0.3)',  icon:'●' },
};
const COMPLEXITY_CFG = {
  Simple:   { color:'#34d399', bg:'rgba(52,211,153,0.12)'  },
  Medium:   { color:'#38bdf8', bg:'rgba(56,189,248,0.12)'  },
  Complex:  { color:'#fb923c', bg:'rgba(251,146,60,0.12)'  },
  Critical: { color:'#f472b6', bg:'rgba(244,114,182,0.12)' },
};

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500&display=swap');
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0;}
:root{
  --bg:#060910; --surface:#0d1117; --card:#111827; --hover:#1a2234;
  --border:rgba(255,255,255,0.06); --border-lit:rgba(255,255,255,0.12);
  --t1:#f1f5f9; --t2:#94a3b8; --t3:#475569; --t4:#1e293b;
  --accent:#38bdf8; --green:#34d399; --red:#f87171; --amber:#fbbf24; --purple:#a78bfa;
  --ff:'Syne',sans-serif; --mono:'JetBrains Mono',monospace;
  --r1:8px; --r2:12px; --r3:16px; --r4:24px;
}
body{background:var(--bg);color:var(--t1);font-family:var(--ff);}
.root{
  min-height:100vh;
  background:
    radial-gradient(ellipse 100% 40% at 50% 0%,rgba(56,189,248,0.07) 0%,transparent 60%),
    radial-gradient(ellipse 60% 50% at 90% 90%,rgba(167,139,250,0.05) 0%,transparent 50%),
    var(--bg);
}

/* NAV */
.nav{
  position:sticky;top:0;z-index:200;
  height:60px;padding:0 28px;
  display:flex;align-items:center;justify-content:space-between;
  background:rgba(6,9,16,0.85);backdrop-filter:blur(24px);
  border-bottom:1px solid var(--border);
}
.logo{display:flex;align-items:center;gap:10px;font-size:18px;font-weight:800;letter-spacing:-0.5px;}
.logo-icon{
  width:30px;height:30px;border-radius:8px;font-size:14px;
  background:linear-gradient(135deg,#38bdf8,#818cf8);
  display:flex;align-items:center;justify-content:center;
  box-shadow:0 0 16px rgba(56,189,248,0.5);
}
.nav-right{display:flex;align-items:center;gap:10px;}
.nav-tabs{display:flex;gap:4px;background:var(--surface);border:1px solid var(--border);border-radius:10px;padding:4px;}
.nav-tab{
  padding:6px 14px;border-radius:7px;font-size:12px;font-weight:600;cursor:pointer;
  border:none;background:transparent;color:var(--t3);font-family:var(--ff);transition:all 0.15s;
}
.nav-tab.active{background:var(--card);color:var(--t1);box-shadow:0 1px 3px rgba(0,0,0,0.3);}
.nav-user{
  display:flex;align-items:center;gap:8px;padding:5px 12px;
  border-radius:30px;background:var(--card);border:1px solid var(--border);
  font-size:12px;color:var(--t2);
}
.avatar{
  width:24px;height:24px;border-radius:50%;font-size:10px;font-weight:800;
  background:linear-gradient(135deg,#38bdf8,#818cf8);
  display:flex;align-items:center;justify-content:center;color:white;
}
.role-pill{
  padding:3px 9px;border-radius:20px;font-size:10px;font-weight:700;
  text-transform:uppercase;letter-spacing:0.5px;
  background:rgba(56,189,248,0.12);color:#38bdf8;border:1px solid rgba(56,189,248,0.2);
}
.btn-logout{
  padding:7px 14px;border-radius:var(--r1);font-size:12px;font-weight:700;
  font-family:var(--ff);cursor:pointer;
  background:rgba(248,113,113,0.08);color:#f87171;
  border:1px solid rgba(248,113,113,0.15);transition:all 0.2s;
}
.btn-logout:hover{background:rgba(248,113,113,0.18);}

/* MAIN */
.main{padding:24px 28px;max-width:1700px;margin:0 auto;}

/* STATS */
.stats-grid{display:grid;grid-template-columns:repeat(5,1fr);gap:14px;margin-bottom:24px;}
.stat{
  background:var(--card);border:1px solid var(--border);border-radius:var(--r3);
  padding:20px;position:relative;overflow:hidden;transition:all 0.2s;cursor:default;
}
.stat:hover{border-color:var(--border-lit);transform:translateY(-2px);}
.stat-bar{position:absolute;top:0;left:0;right:0;height:2px;}
.stat-label{font-size:11px;font-weight:600;color:var(--t3);text-transform:uppercase;letter-spacing:0.8px;margin-bottom:10px;}
.stat-val{font-size:32px;font-weight:800;line-height:1;margin-bottom:6px;}
.stat-sub{font-size:11px;color:var(--t3);font-family:var(--mono);}

/* CHARTS ROW */
.charts-row{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-bottom:24px;}
.chart-card{
  background:var(--card);border:1px solid var(--border);
  border-radius:var(--r3);padding:20px;
}
.chart-title{font-size:13px;font-weight:700;color:var(--t2);margin-bottom:16px;display:flex;align-items:center;gap:8px;}
.chart-title::before{content:'';width:3px;height:14px;border-radius:2px;background:linear-gradient(180deg,#38bdf8,#818cf8);}

/* SECTION */
.sec-header{display:flex;align-items:center;justify-content:space-between;margin-bottom:16px;}
.sec-title{font-size:14px;font-weight:700;display:flex;align-items:center;gap:8px;}
.sec-title::before{content:'';width:3px;height:16px;border-radius:2px;background:linear-gradient(180deg,#38bdf8,#818cf8);}

/* BUTTONS */
.btn-primary{
  display:flex;align-items:center;gap:6px;
  padding:9px 18px;border-radius:var(--r1);border:none;
  background:linear-gradient(135deg,#38bdf8,#818cf8);
  color:white;font-size:12px;font-weight:700;font-family:var(--ff);
  cursor:pointer;transition:all 0.2s;box-shadow:0 0 16px rgba(56,189,248,0.25);
}
.btn-primary:hover{transform:translateY(-1px);box-shadow:0 0 24px rgba(56,189,248,0.4);}
.btn-ghost{
  padding:9px 18px;border-radius:var(--r1);border:1px solid var(--border);
  background:transparent;color:var(--t3);font-size:12px;font-weight:600;
  font-family:var(--ff);cursor:pointer;transition:all 0.2s;
}
.btn-ghost:hover{border-color:var(--border-lit);color:var(--t2);}
.btn-green{
  padding:6px 12px;border-radius:6px;border:1px solid rgba(52,211,153,0.25);
  background:rgba(52,211,153,0.1);color:#34d399;
  font-size:11px;font-weight:700;font-family:var(--ff);cursor:pointer;transition:all 0.2s;
}
.btn-green:hover{background:rgba(52,211,153,0.2);}
.btn-red{
  padding:6px 12px;border-radius:6px;border:1px solid rgba(248,113,113,0.2);
  background:rgba(248,113,113,0.08);color:#f87171;
  font-size:11px;font-weight:700;font-family:var(--ff);cursor:pointer;transition:all 0.2s;
}
.btn-red:hover{background:rgba(248,113,113,0.18);}

/* FORM PANEL */
.form-panel{
  background:var(--card);border:1px solid rgba(56,189,248,0.2);
  border-radius:var(--r4);padding:24px;margin-bottom:20px;
  box-shadow:0 0 40px rgba(56,189,248,0.05);
  animation:slideDown 0.2s ease;
}
@keyframes slideDown{from{opacity:0;transform:translateY(-8px);}to{opacity:1;transform:translateY(0);}}
.form-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;}
.form-full{grid-column:1/-1;}
.field label{display:block;font-size:10px;font-weight:700;color:var(--t3);text-transform:uppercase;letter-spacing:0.8px;margin-bottom:5px;}
.inp,.sel,.txta{
  width:100%;background:var(--surface);border:1px solid var(--border);
  border-radius:var(--r1);padding:9px 12px;font-size:12px;
  color:var(--t1);font-family:var(--ff);outline:none;transition:all 0.2s;
}
.inp:focus,.sel:focus,.txta:focus{border-color:rgba(56,189,248,0.4);box-shadow:0 0 0 3px rgba(56,189,248,0.08);}
.sel option{background:var(--card);}
.txta{height:72px;resize:none;}
.form-footer{display:flex;gap:10px;margin-top:18px;}
.est-preview{
  grid-column:1/-1;display:flex;align-items:center;gap:12px;
  background:rgba(56,189,248,0.05);border:1px solid rgba(56,189,248,0.1);
  border-radius:var(--r1);padding:10px 14px;font-family:var(--mono);font-size:12px;color:var(--t2);
}
.est-val{color:#38bdf8;font-weight:700;font-size:16px;}

/* KANBAN */
.kanban{display:grid;grid-template-columns:repeat(6,1fr);gap:12px;}
.col{
  background:var(--card);border:1px solid var(--border);
  border-radius:var(--r3);padding:14px;min-height:280px;transition:border-color 0.2s;
}
.col:hover{border-color:var(--border-lit);}
.col-head{display:flex;align-items:center;gap:7px;margin-bottom:12px;padding-bottom:10px;border-bottom:1px solid var(--border);}
.col-dot{width:7px;height:7px;border-radius:50%;flex-shrink:0;}
.col-name{font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.7px;flex:1;}
.col-cnt{font-size:10px;font-weight:700;font-family:var(--mono);padding:2px 6px;border-radius:8px;background:var(--surface);color:var(--t3);}

/* BLOCK CARD */
.bcard{
  background:var(--surface);border:1px solid var(--border);
  border-radius:var(--r2);padding:11px;margin-bottom:8px;
  position:relative;overflow:hidden;transition:all 0.2s;
}
.bcard::before{
  content:'';position:absolute;left:0;top:0;bottom:0;width:3px;
  background:var(--bc-accent,#64748b);
  box-shadow:2px 0 8px var(--bc-glow,rgba(100,116,139,0.3));
}
.bcard:hover{border-color:var(--border-lit);transform:translateY(-1px);background:var(--hover);}
.bc-name{font-size:12px;font-weight:700;color:var(--t1);padding-left:8px;margin-bottom:3px;}
.bc-meta{font-size:10px;color:var(--t3);font-family:var(--mono);padding-left:8px;margin-bottom:7px;}
.bc-tags{display:flex;align-items:center;gap:5px;padding-left:8px;margin-bottom:7px;flex-wrap:wrap;}
.ctag{font-size:9px;font-weight:700;padding:2px 7px;border-radius:4px;font-family:var(--mono);text-transform:uppercase;}
.hrs{font-size:10px;font-weight:600;font-family:var(--mono);color:var(--amber);}
.bc-eng{font-size:10px;color:#38bdf8;padding-left:8px;margin-bottom:6px;display:flex;align-items:center;gap:3px;}
.bc-rej{font-size:10px;color:#f87171;padding:5px 8px;background:rgba(248,113,113,0.07);border-radius:5px;margin-top:5px;border-left:2px solid #f87171;}
.mini-sel{
  width:100%;background:var(--card);border:1px solid var(--border);
  border-radius:6px;padding:5px 8px;color:var(--t2);font-size:10px;
  font-family:var(--ff);font-weight:600;cursor:pointer;outline:none;margin-top:5px;transition:border-color 0.2s;
}
.mini-sel:focus{border-color:rgba(56,189,248,0.4);}
.action-row{display:flex;gap:5px;margin-top:6px;}
.empty-col{text-align:center;padding:24px 8px;color:var(--t4);font-size:11px;}
.empty-icon{font-size:18px;margin-bottom:4px;opacity:0.4;}

/* ACTIVITY LOG */
.activity-list{display:flex;flex-direction:column;gap:8px;}
.act-item{
  display:flex;align-items:flex-start;gap:12px;
  background:var(--card);border:1px solid var(--border);
  border-radius:var(--r2);padding:12px 14px;transition:border-color 0.2s;
}
.act-item:hover{border-color:var(--border-lit);}
.act-dot{width:8px;height:8px;border-radius:50%;flex-shrink:0;margin-top:4px;}
.act-body{flex:1;}
.act-title{font-size:12px;font-weight:600;color:var(--t1);margin-bottom:2px;}
.act-sub{font-size:11px;color:var(--t3);font-family:var(--mono);}
.act-time{font-size:10px;color:var(--t4);font-family:var(--mono);white-space:nowrap;}

/* HOURS TABLE */
.hours-table{width:100%;border-collapse:collapse;}
.hours-table th{font-size:10px;font-weight:700;color:var(--t3);text-transform:uppercase;letter-spacing:0.7px;padding:8px 12px;text-align:left;border-bottom:1px solid var(--border);}
.hours-table td{font-size:12px;padding:10px 12px;border-bottom:1px solid var(--border);color:var(--t2);}
.hours-table tr:last-child td{border-bottom:none;}
.hours-table tr:hover td{background:var(--hover);}
.td-name{color:var(--t1);font-weight:600;}
.td-mono{font-family:var(--mono);}
.progress-bar{height:4px;border-radius:2px;background:var(--surface);overflow:hidden;margin-top:3px;}
.progress-fill{height:100%;border-radius:2px;transition:width 0.5s ease;}

/* TOAST */
.toast-wrap{position:fixed;bottom:24px;right:24px;z-index:999;display:flex;flex-direction:column;gap:8px;}
.toast{
  padding:12px 18px;border-radius:var(--r2);font-size:13px;font-weight:600;
  backdrop-filter:blur(12px);animation:fadeUp 0.3s ease;
  box-shadow:0 8px 32px rgba(0,0,0,0.4);
}
@keyframes fadeUp{from{opacity:0;transform:translateY(8px);}to{opacity:1;transform:translateY(0);}}
.toast.success{background:rgba(52,211,153,0.15);border:1px solid rgba(52,211,153,0.3);color:#34d399;}
.toast.error{background:rgba(248,113,113,0.15);border:1px solid rgba(248,113,113,0.3);color:#f87171;}
.toast.info{background:rgba(56,189,248,0.15);border:1px solid rgba(56,189,248,0.3);color:#38bdf8;}

/* LOADING */
.loading{min-height:100vh;display:flex;align-items:center;justify-content:center;background:var(--bg);flex-direction:column;gap:14px;}
.spinner{width:36px;height:36px;border-radius:50%;border:2px solid var(--border);border-top-color:#38bdf8;animation:spin 0.8s linear infinite;}
@keyframes spin{to{transform:rotate(360deg);}}

/* SCROLLBAR */
::-webkit-scrollbar{width:5px;height:5px;}
::-webkit-scrollbar-track{background:var(--bg);}
::-webkit-scrollbar-thumb{background:var(--border-lit);border-radius:3px;}

/* UNASSIGNED BADGE */
.unassigned-flag{
  display:inline-flex;align-items:center;gap:4px;
  font-size:9px;font-weight:700;padding:2px 7px;border-radius:4px;
  background:rgba(251,191,36,0.1);color:var(--amber);
  border:1px solid rgba(251,191,36,0.2);margin-left:6px;
}
/* TEAM */
.team-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;}
.user-card{
  background:var(--card);border:1px solid var(--border);
  border-radius:var(--r3);padding:20px;transition:all 0.2s;
  display:flex;flex-direction:column;gap:12px;
}
.user-card:hover{border-color:var(--border-lit);transform:translateY(-1px);}
.user-card-top{display:flex;align-items:center;gap:12px;}
.user-big-avatar{
  width:44px;height:44px;border-radius:14px;font-size:18px;font-weight:800;
  background:linear-gradient(135deg,#38bdf8,#818cf8);
  display:flex;align-items:center;justify-content:center;color:white;flex-shrink:0;
}
.user-info{flex:1;}
.user-name{font-size:14px;font-weight:700;color:var(--t1);margin-bottom:2px;}
.user-email{font-size:11px;color:var(--t3);font-family:var(--mono);}
.user-card-bottom{display:flex;align-items:center;gap:8px;}
.role-select{
  flex:1;background:var(--surface);border:1px solid var(--border);
  border-radius:var(--r1);padding:7px 10px;font-size:12px;
  color:var(--t1);font-family:var(--ff);font-weight:600;outline:none;
  cursor:pointer;transition:all 0.2s;
}
.role-select:focus{border-color:rgba(56,189,248,0.4);}
.role-select option{background:var(--card);}
.btn-del-user{
  padding:7px 10px;border-radius:var(--r1);border:1px solid rgba(248,113,113,0.2);
  background:rgba(248,113,113,0.08);color:#f87171;
  font-size:12px;cursor:pointer;transition:all 0.2s;font-family:var(--ff);
}
.btn-del-user:hover{background:rgba(248,113,113,0.2);}
.role-pending{color:var(--amber);}
.role-engineer{color:var(--accent);}
.role-manager{color:var(--green);}
.role-admin{color:var(--purple);}
.you-badge{
  font-size:9px;font-weight:700;padding:2px 7px;border-radius:4px;
  background:rgba(56,189,248,0.1);color:#38bdf8;border:1px solid rgba(56,189,248,0.2);
  margin-left:6px;
}
.user-blocks{font-size:11px;color:var(--t3);font-family:var(--mono);}
.pending-banner{
  background:rgba(251,191,36,0.08);border:1px solid rgba(251,191,36,0.2);
  border-radius:var(--r2);padding:14px 18px;margin-bottom:16px;
  display:flex;align-items:center;gap:10px;font-size:13px;color:var(--amber);
}
`;

function Toast({ toasts }) {
  return (
    <div className="toast-wrap">
      {toasts.map(t => (
        <div key={t.id} className={`toast ${t.type}`}>{t.msg}</div>
      ))}
    </div>
  );
}

function useToast() {
  const [toasts, setToasts] = useState([]);
  const show = useCallback((msg, type = 'info') => {
    const id = Date.now();
    setToasts(p => [...p, { id, msg, type }]);
    setTimeout(() => setToasts(p => p.filter(t => t.id !== id)), 3000);
  }, []);
  return { toasts, show };
}

const COMPLEXITY_FACTORS = { Simple: 1, Medium: 1.5, Complex: 2.5, Critical: 4 };

export default function Dashboard() {
  const [user, setUser] = useState(null);
  const [blocks, setBlocks] = useState([]);
  const [stats, setStats] = useState(null);
  const [engineers, setEngineers] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [tab, setTab] = useState('kanban');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name:'', type:'Inverter', description:'', technologyNode:'180nm', complexity:'Simple', estimatedArea:'', baseHours:8 });
  const { toasts, show } = useToast();

  const isManager = user?.role === 'manager' || user?.role === 'admin';
  const estPreview = form.baseHours * (COMPLEXITY_FACTORS[form.complexity] || 1);

  const fetchAll = useCallback(async () => {
    const [b, s] = await Promise.all([
      axios.get(`${API}/api/blocks`, { withCredentials: true }),
      axios.get(`${API}/api/blocks/stats`, { withCredentials: true }),
    ]);
    setBlocks(b.data);
    setStats(s.data);
  }, []);
  const fetchAllUsers = useCallback(async () => {
  setUsersLoading(true);
  try {
    const res = await axios.get(`${API}/api/users`, { withCredentials: true });
    setAllUsers(res.data);
  } catch (err) {
    show('Could not load users', 'error');
  } finally {
    setUsersLoading(false);
  }
}, [show]);

  useEffect(() => {
    axios.get(`${API}/auth/me`, { withCredentials: true })
      .then(r => setUser(r.data))
      .catch(() => window.location.href = '/');
  }, []);

  useEffect(() => {
  if (!user) return;
  fetchAll();
  if (isManager) {
    axios.get(`${API}/api/users/engineers`, { withCredentials: true }).then(r => setEngineers(r.data));
    fetchAllUsers();
  }
  const iv = setInterval(fetchAll, 15000);
  return () => clearInterval(iv);
}, [user, fetchAll, fetchAllUsers, isManager]);

  const createBlock = async () => {
    if (!form.name.trim()) return show('Block name is required', 'error');
    try {
      await axios.post(`${API}/api/blocks`, form, { withCredentials: true });
      setShowForm(false);
      setForm({ name:'', type:'Inverter', description:'', technologyNode:'180nm', complexity:'Simple', estimatedArea:'', baseHours:8 });
      await fetchAll();
      show('Block created successfully', 'success');
    } catch { show('Failed to create block', 'error'); }
  };

  const updateStatus = async (id, status, comment = '') => {
    try {
      await axios.patch(`${API}/api/blocks/${id}/status`, { status, comment }, { withCredentials: true });
      await fetchAll();
      show(`Block moved to ${status}`, status === 'Completed' ? 'success' : 'info');
    } catch { show('Failed to update status', 'error'); }
  };

  const assignEngineer = async (blockId, engineerId) => {
    try {
      await axios.patch(`${API}/api/blocks/${blockId}/assign`, { engineerId }, { withCredentials: true });
      await fetchAll();
      show('Engineer assigned', 'success');
    } catch { show('Assignment failed', 'error'); }
  };

  const deleteBlock = async (id) => {
    if (!window.confirm('Delete this block?')) return;
    try {
      await axios.delete(`${API}/api/blocks/${id}`, { withCredentials: true });
      await fetchAll();
      show('Block deleted', 'info');
    } catch { show('Delete failed', 'error'); }
  };
  const updateUserRole = async (userId, role) => {
  try {
    await axios.patch(`${API}/api/users/${userId}/role`, { role }, { withCredentials: true });
    await fetchAllUsers();
    await fetchAll();
    show(`Role updated to ${role}`, 'success');
  } catch { show('Failed to update role', 'error'); }
};

const deleteUser = async (userId) => {
  if (!window.confirm('Remove this user?')) return;
  try {
    await axios.delete(`${API}/api/users/${userId}`, { withCredentials: true });
    await fetchAllUsers();
    show('User removed', 'info');
  } catch { show('Failed to remove user', 'error'); }
};

  // Build activity log from all block histories
  const activityLog = blocks
    .flatMap(b => (b.history || []).map(h => ({ ...h, blockName: b.name, blockId: b._id })))
    .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
    .slice(0, 30);

  const stageChartData = STAGES.map(s => ({
    name: s.replace(' ', '\n'), value: stats?.byStage?.[s] || 0, color: STAGE_CFG[s].color
  }));

  const hoursData = [
    { name: 'Estimated', value: stats?.totalEst || 0, color: '#38bdf8' },
    { name: 'Actual', value: stats?.totalActual || 0, color: '#34d399' },
  ];

  if (!user) return (
    <><style>{CSS}</style>
      <div className="loading"><div className="spinner" /><span style={{color:'var(--t3)',fontSize:12,fontFamily:'var(--ff)'}}>Loading LayoutFlow…</span></div>
    </>
  );

  return (
    <><style>{CSS}</style>
    <div className="root">
      <Toast toasts={toasts} />

      {/* NAV */}
      <nav className="nav">
        <div className="logo"><div className="logo-icon">⚡</div>LayoutFlow</div>
        <div className="nav-tabs">
          {[['kanban','📋 Kanban'],['analytics','📊 Analytics'],['hours','⏱ Hours'],['activity','🕒 Activity'],['team','👥 Team']].map(([k,l])=>(
  <button key={k} className={`nav-tab ${tab===k?'active':''}`} onClick={()=>setTab(k)}>{l}</button>
))}
        </div>
        <div className="nav-right">
          <div className="nav-user">
            <div className="avatar">{user.name?.[0]?.toUpperCase()}</div>
            <span style={{fontSize:12,color:'var(--t2)'}}>{user.name}</span>
          </div>
          <span className="role-pill">{user.role}</span>
          <button className="btn-logout" onClick={()=>window.location.href=`${API}/auth/logout`}>Sign out</button>
        </div>
      </nav>

      <div className="main">

        {/* STATS */}
        <div className="stats-grid">
          {[
            { label:'Total Blocks', val: stats?.total||0, sub:`${stats?.unassigned||0} unassigned`, color:'#38bdf8' },
            { label:'Completed', val: stats?.completed||0, sub:`of ${stats?.total||0} blocks`, color:'#34d399' },
            { label:'In Review', val: stats?.pendingReview||0, sub:'awaiting approval', color:'#f472b6' },
            { label:'Est. Hours', val:`${stats?.totalEst||0}h`, sub:'total estimated', color:'#fbbf24' },
            { label:'Actual Hours', val:`${stats?.totalActual||0}h`, sub:'hours logged', color:'#a78bfa' },
          ].map(s=>(
            <div key={s.label} className="stat">
              <div className="stat-bar" style={{background:s.color,boxShadow:`0 0 10px ${s.color}`}} />
              <div className="stat-label">{s.label}</div>
              <div className="stat-val" style={{color:s.color}}>{s.val}</div>
              <div className="stat-sub">{s.sub}</div>
            </div>
          ))}
        </div>

        {/* KANBAN TAB */}
        {tab==='kanban' && (
          <>
            <div className="sec-header">
              <div className="sec-title">Workflow Kanban Board</div>
              {isManager && (
                <button className="btn-primary" onClick={()=>setShowForm(v=>!v)}>
                  {showForm?'✕ Cancel':'+ New Block'}
                </button>
              )}
            </div>

            {showForm && (
              <div className="form-panel">
                <div style={{fontSize:14,fontWeight:700,marginBottom:16,color:'var(--t1)'}}>Define New Layout Block</div>
                <div className="form-grid">
                  <div className="field"><label>Block Name</label><input className="inp" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="e.g. Inverter_Block_1" /></div>
                  <div className="field"><label>Estimated Area</label><input className="inp" value={form.estimatedArea} onChange={e=>setForm({...form,estimatedArea:e.target.value})} placeholder="e.g. 500um²" /></div>
                  <div className="field"><label>Base Hours</label><input className="inp" type="number" value={form.baseHours} onChange={e=>setForm({...form,baseHours:Number(e.target.value)})} /></div>
                  <div className="field"><label>Block Type</label>
                    <select className="sel" value={form.type} onChange={e=>setForm({...form,type:e.target.value})}>
                      {['Inverter','Current Mirror','Diff Pair','Bandgap','OTA'].map(o=><option key={o}>{o}</option>)}
                    </select>
                  </div>
                  <div className="field"><label>Technology Node</label>
                    <select className="sel" value={form.technologyNode} onChange={e=>setForm({...form,technologyNode:e.target.value})}>
                      {['28nm','65nm','90nm','180nm','350nm'].map(o=><option key={o}>{o}</option>)}
                    </select>
                  </div>
                  <div className="field"><label>Complexity</label>
                    <select className="sel" value={form.complexity} onChange={e=>setForm({...form,complexity:e.target.value})}>
                      {['Simple','Medium','Complex','Critical'].map(o=><option key={o}>{o}</option>)}
                    </select>
                  </div>
                  <div className="field form-full"><label>Description</label><textarea className="txta" value={form.description} onChange={e=>setForm({...form,description:e.target.value})} placeholder="Brief description of this layout block…" /></div>
                  <div className="est-preview form-full">
                    <span>Estimated Hours:</span>
                    <span className="est-val">{estPreview}h</span>
                    <span style={{color:'var(--t4)',fontSize:11,fontFamily:'var(--mono)'}}>= {form.baseHours}h base × {COMPLEXITY_FACTORS[form.complexity]}× {form.complexity}</span>
                  </div>
                </div>
                <div className="form-footer">
                  <button className="btn-primary" onClick={createBlock}>✓ Create Block</button>
                  <button className="btn-ghost" onClick={()=>setShowForm(false)}>Cancel</button>
                </div>
              </div>
            )}

            <div className="kanban">
              {STAGES.map(stage=>{
                const cfg = STAGE_CFG[stage];
                const sb = blocks.filter(b=>b.status===stage);
                return (
                  <div key={stage} className="col">
                    <div className="col-head">
                      <div className="col-dot" style={{background:cfg.color,boxShadow:`0 0 6px ${cfg.glow}`}} />
                      <span className="col-name" style={{color:cfg.color}}>{stage}</span>
                      <span className="col-cnt">{sb.length}</span>
                    </div>
                    {sb.length===0&&<div className="empty-col"><div className="empty-icon">{cfg.icon}</div>Empty</div>}
                    {sb.map(block=>{
                      const cc = COMPLEXITY_CFG[block.complexity]||{};
                      const sc = STAGE_CFG[block.status]||{};
                      return (
                        <div key={block._id} className="bcard" style={{'--bc-accent':sc.color,'--bc-glow':sc.glow}}>
                          <div style={{display:'flex',alignItems:'flex-start',justifyContent:'space-between'}}>
                            <div className="bc-name">{block.name}</div>
                            {isManager&&<button onClick={()=>deleteBlock(block._id)} style={{background:'none',border:'none',color:'var(--t4)',cursor:'pointer',fontSize:12,padding:'0 4px'}}>✕</button>}
                          </div>
                          <div className="bc-meta">{block.type} · {block.technologyNode}</div>
                          <div className="bc-tags">
                            <span className="ctag" style={{background:cc.bg,color:cc.color}}>{block.complexity}</span>
                            <span className="hrs">⏱ {block.estimatedHours}h</span>
                            {!block.assignedTo&&<span className="unassigned-flag">⚠ Unassigned</span>}
                          </div>
                          {block.assignedTo&&<div className="bc-eng"><span>👤</span>{block.assignedTo.name}</div>}

                          {isManager&&!block.assignedTo&&engineers.length>0&&(
                            <select className="mini-sel" onChange={e=>assignEngineer(block._id,e.target.value)} defaultValue="">
                              <option value="" disabled>⊕ Assign Engineer</option>
                              {engineers.map(e=><option key={e._id} value={e._id}>{e.name}</option>)}
                            </select>
                          )}

                          {isManager&&stage==='Review'&&(
                            <div className="action-row">
                              <button className="btn-green" onClick={()=>updateStatus(block._id,'Completed')}>✓ Approve</button>
                              <button className="btn-red" onClick={()=>{const c=prompt('Rejection reason:');if(c)updateStatus(block._id,'In Progress',c);}}>✕ Reject</button>
                            </div>
                          )}
                          {!isManager&&block.assignedTo?._id===user._id&&stage!=='Completed'&&stage!=='Review'&&(
                            <select className="mini-sel" onChange={e=>updateStatus(block._id,e.target.value)} defaultValue={stage}>
                              {STAGES.filter(s=>s!=='Completed').map(s=><option key={s} value={s}>{s}</option>)}
                            </select>
                          )}
                          {block.rejectionComment&&<div className="bc-rej">⚠ {block.rejectionComment}</div>}
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </>
        )}

        {/* ANALYTICS TAB */}
        {tab==='analytics' && (
          <>
            <div className="sec-header"><div className="sec-title">Analytics Overview</div></div>
            <div className="charts-row">
              <div className="chart-card">
                <div className="chart-title">Blocks by Pipeline Stage</div>
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={stageChartData} margin={{top:0,right:0,bottom:0,left:-20}}>
                    <XAxis dataKey="name" tick={{fill:'#475569',fontSize:9,fontFamily:'JetBrains Mono'}} axisLine={false} tickLine={false} />
                    <YAxis tick={{fill:'#475569',fontSize:9,fontFamily:'JetBrains Mono'}} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={{background:'#111827',border:'1px solid rgba(255,255,255,0.08)',borderRadius:8,fontSize:12,fontFamily:'Syne'}} cursor={{fill:'rgba(255,255,255,0.03)'}} />
                    <Bar dataKey="value" radius={[4,4,0,0]}>
                      {stageChartData.map((entry,i)=><Cell key={i} fill={entry.color} />)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="chart-card">
                <div className="chart-title">Estimated vs Actual Hours</div>
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={hoursData} margin={{top:0,right:0,bottom:0,left:-20}}>
                    <XAxis dataKey="name" tick={{fill:'#475569',fontSize:11,fontFamily:'Syne'}} axisLine={false} tickLine={false} />
                    <YAxis tick={{fill:'#475569',fontSize:9,fontFamily:'JetBrains Mono'}} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={{background:'#111827',border:'1px solid rgba(255,255,255,0.08)',borderRadius:8,fontSize:12,fontFamily:'Syne'}} cursor={{fill:'rgba(255,255,255,0.03)'}} />
                    <Bar dataKey="value" radius={[4,4,0,0]}>
                      {hoursData.map((entry,i)=><Cell key={i} fill={entry.color} />)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
            <div className="charts-row">
              <div className="chart-card">
                <div className="chart-title">Complexity Distribution</div>
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie data={Object.entries(COMPLEXITY_CFG).map(([k,v])=>({name:k,value:blocks.filter(b=>b.complexity===k).length,color:v.color}))}
                      cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value" paddingAngle={3}>
                      {Object.entries(COMPLEXITY_CFG).map(([k,v],i)=><Cell key={i} fill={v.color} />)}
                    </Pie>
                    <Tooltip contentStyle={{background:'#111827',border:'1px solid rgba(255,255,255,0.08)',borderRadius:8,fontSize:12,fontFamily:'Syne'}} />
                  </PieChart>
                </ResponsiveContainer>
                <div style={{display:'flex',gap:12,justifyContent:'center',flexWrap:'wrap',marginTop:8}}>
                  {Object.entries(COMPLEXITY_CFG).map(([k,v])=>(
                    <div key={k} style={{display:'flex',alignItems:'center',gap:5,fontSize:11,color:'var(--t3)'}}>
                      <div style={{width:8,height:8,borderRadius:2,background:v.color}} />{k}: {blocks.filter(b=>b.complexity===k).length}
                    </div>
                  ))}
                </div>
              </div>
              <div className="chart-card">
                <div className="chart-title">Technology Node Distribution</div>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={['28nm','65nm','90nm','180nm','350nm'].map(n=>({name:n,value:blocks.filter(b=>b.technologyNode===n).length}))} margin={{top:0,right:0,bottom:0,left:-20}}>
                    <XAxis dataKey="name" tick={{fill:'#475569',fontSize:10,fontFamily:'JetBrains Mono'}} axisLine={false} tickLine={false} />
                    <YAxis tick={{fill:'#475569',fontSize:9,fontFamily:'JetBrains Mono'}} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={{background:'#111827',border:'1px solid rgba(255,255,255,0.08)',borderRadius:8,fontSize:12,fontFamily:'Syne'}} cursor={{fill:'rgba(255,255,255,0.03)'}} />
                    <Bar dataKey="value" fill="#818cf8" radius={[4,4,0,0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </>
        )}

        {/* HOURS TAB */}
        {tab==='hours' && (
          <>
            <div className="sec-header"><div className="sec-title">Effort Tracking — Estimated vs Actual</div></div>
            <div className="chart-card" style={{marginBottom:20}}>
              <table className="hours-table">
                <thead>
                  <tr>
                    <th>Block</th><th>Type</th><th>Complexity</th><th>Est. Hours</th><th>Actual Hours</th><th>Progress</th><th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {blocks.map(b=>{
                    const pct = b.estimatedHours ? Math.min(100, Math.round((b.actualHours/b.estimatedHours)*100)) : 0;
                    const sc = STAGE_CFG[b.status]||{};
                    const cc = COMPLEXITY_CFG[b.complexity]||{};
                    return (
                      <tr key={b._id}>
                        <td className="td-name">{b.name}</td>
                        <td className="td-mono" style={{fontSize:11,color:'var(--t3)'}}>{b.type}</td>
                        <td><span className="ctag" style={{background:cc.bg,color:cc.color,fontSize:9}}>{b.complexity}</span></td>
                        <td className="td-mono" style={{color:'var(--amber)'}}>{b.estimatedHours}h</td>
                        <td className="td-mono" style={{color:'var(--green)'}}>
                          {isManager||b.assignedTo?._id===user._id ? (
                            <input type="number" defaultValue={b.actualHours} onBlur={async e=>{
                              await axios.patch(`${API}/api/blocks/${b._id}/hours`,{actualHours:Number(e.target.value)},{withCredentials:true});
                              await fetchAll(); show('Hours updated','success');
                            }} style={{width:60,background:'var(--surface)',border:'1px solid var(--border)',borderRadius:4,padding:'3px 6px',color:'var(--green)',fontSize:11,fontFamily:'var(--mono)',outline:'none'}} />
                          ) : `${b.actualHours}h`}
                        </td>
                        <td style={{minWidth:120}}>
                          <div style={{fontSize:10,color:'var(--t3)',fontFamily:'var(--mono)',marginBottom:3}}>{pct}%</div>
                          <div className="progress-bar">
                            <div className="progress-fill" style={{width:`${pct}%`,background:pct>100?'#f87171':pct>75?'#fbbf24':'#34d399'}} />
                          </div>
                        </td>
                        <td><span style={{color:sc.color,fontSize:11,fontFamily:'var(--mono)',fontWeight:600}}>{b.status}</span></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {blocks.length===0&&<div className="empty-col" style={{padding:40}}>No blocks yet</div>}
            </div>
          </>
        )}

        {/* ACTIVITY TAB */}
        {tab==='activity' && (
          <>
            <div className="sec-header"><div className="sec-title">Audit Log — All Actions</div></div>
            <div className="activity-list">
              {activityLog.length===0&&<div style={{color:'var(--t3)',fontSize:13,padding:20}}>No activity yet</div>}
              {activityLog.map((a,i)=>{
                const sc = a.to ? STAGE_CFG[a.to]||{} : {color:'#64748b'};
                return (
                  <div key={i} className="act-item">
                    <div className="act-dot" style={{background:sc.color,boxShadow:`0 0 6px ${sc.glow||'transparent'}`}} />
                    <div className="act-body">
                      <div className="act-title">
                        <span style={{color:'var(--accent)'}}>{a.blockName}</span>
                        {a.from&&<span style={{color:'var(--t3)'}}> · {a.from} → </span>}
                        {a.to&&<span style={{color:sc.color}}>{a.to}</span>}
                      </div>
                      <div className="act-sub">
                        {a.by?.name&&<span>by {a.by.name}</span>}
                        {a.comment&&<span style={{color:'var(--t4)'}}> · "{a.comment}"</span>}
                      </div>
                    </div>
                    <div className="act-time">{new Date(a.timestamp).toLocaleString()}</div>
                  </div>
                );
              })}
            </div>
          </>
        )}
        {/* TEAM TAB */}
{tab === 'team' && (
  <>
    <div className="sec-header">
      <div className="sec-title">Team Management</div>
      <div style={{ fontSize: 12, color: 'var(--t3)', fontFamily: 'var(--mono)' }}>
        {allUsers.filter(u => u.role === 'pending').length} pending · {allUsers.filter(u => u.role === 'engineer').length} engineers · {allUsers.filter(u => u.role === 'manager').length} managers
      </div>
    </div>

    {allUsers.filter(u => u.role === 'pending').length > 0 && (
      <div className="pending-banner">
        ⚠ {allUsers.filter(u => u.role === 'pending').length} user(s) waiting for role assignment
      </div>
    )}

    {usersLoading ? (
      <div style={{ color: 'var(--t3)', fontSize: 13, padding: 20 }}>Loading users...</div>
    ) : (
      <div className="team-grid">
        {allUsers.map(u => {
          const userBlocks = blocks.filter(b => b.assignedTo?._id === u._id || b.assignedTo === u._id);
          const isYou = u._id === user._id;
          return (
            <div key={u._id} className="user-card">
              <div className="user-card-top">
                <div className="user-big-avatar">{u.name?.[0]?.toUpperCase()}</div>
                <div className="user-info">
                  <div className="user-name">
                    {u.name}
                    {isYou && <span className="you-badge">YOU</span>}
                  </div>
                  <div className="user-email">{u.email}</div>
                  <div className="user-blocks" style={{ marginTop: 4 }}>
                    {userBlocks.length} block{userBlocks.length !== 1 ? 's' : ''} assigned
                  </div>
                </div>
              </div>

              <div className="user-card-bottom">
                <select
                  className="role-select"
                  value={u.role}
                  onChange={e => updateUserRole(u._id, e.target.value)}
                  disabled={isYou}
                >
                  <option value="pending">⏳ Pending</option>
                  <option value="engineer">🔧 Engineer</option>
                  <option value="manager">📋 Manager</option>
                  <option value="admin">⚡ Admin</option>
                </select>

                {!isYou && (
                  <button className="btn-del-user" onClick={() => deleteUser(u._id)}>✕</button>
                )}
              </div>

              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {userBlocks.slice(0, 3).map(b => (
                  <span key={b._id} style={{
                    fontSize: 10, padding: '2px 7px', borderRadius: 4,
                    background: 'var(--surface)', color: 'var(--t3)',
                    border: '1px solid var(--border)', fontFamily: 'var(--mono)'
                  }}>{b.name}</span>
                ))}
                {userBlocks.length > 3 && (
                  <span style={{ fontSize: 10, color: 'var(--t3)', fontFamily: 'var(--mono)', padding: '2px 4px' }}>+{userBlocks.length - 3} more</span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    )}
  </>
)}

      </div>
    </div>
    </>
  );
}