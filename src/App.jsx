import { useState, useEffect, useCallback } from "react";

import { AppContext } from "./context/AppContext";
import { nowStr } from "./utils/helpers";
import Toast   from "./components/Toast";
import Sidebar from "./components/Sidebar";
import AuthPage from "./auth/AuthPage";

import HomePage            from "./pages/HomePage";
import DashboardPage       from "./pages/DashboardPage";
import MindMapPage         from "./pages/MindMapPage";
import VivaPage            from "./pages/VivaPage";
import AdaptivePage        from "./pages/AdaptivePage";
import TeacherPage         from "./pages/TeacherPage";
import GamificationPage    from "./pages/GamificationPage";
import ProgressPage        from "./pages/ProgressPage";
import PomodoroPage        from "./pages/PomodoroPage";
import PlannerPage         from "./pages/PlannerPage";
import NotesPage           from "./pages/NotesPage";
import HistoryPage         from "./pages/HistoryPage";
import SettingsPage        from "./pages/SettingsPage";
import ExplainerVideoPage  from "./pages/ExplainerVideoPage";
import MultiplayerQuizPage from "./pages/MultiplayerQuizPage";
import AutoReelPage        from "./pages/AutoReelPage";
import InfographicPage     from "./pages/InfographicPage";
import StoryModePage       from "./pages/StoryModePage";
import DebateModePage      from "./pages/DebateModePage";
import StudyMusicPage      from "./pages/StudyMusicPage";
import { StudyGroupsPage, ShareChallengePage, ClassroomPage, PeerLearningPage } from "./pages/SocialLearning";

const NAV = [
  { id:"home" },{ id:"dashboard" },{ id:"mindmap" },{ id:"viva" },{ id:"adaptive" },
  { id:"explainer" },{ id:"gamification" },{ id:"progress" },{ id:"pomodoro" },
  { id:"planner" },{ id:"notes" },{ id:"history" },{ id:"settings" },
  { id:"explainervideo" },{ id:"multiplayer" },{ id:"reel" },{ id:"infographic" },
  { id:"story" },{ id:"debate" },{ id:"music" },{ id:"studygroups" },
  { id:"sharechallenge" },{ id:"classroom" },{ id:"peerlearn" },
];

// Bottom nav items shown on mobile (most-used 5)
const BOTTOM_NAV = [
  { id:"home",        icon:"⌂",  label:"Home" },
  { id:"reel",        icon:"🎬", label:"Reels" },
  { id:"multiplayer", icon:"⚔️", label:"Quiz" },
  { id:"notes",       icon:"✎",  label:"Notes" },
  { id:"settings",    icon:"⚙",  label:"More" },
];

// ── useIsMobile hook ──────────────────────────────────────────────────────────
function useIsMobile() {
  const [isMobile, setIsMobile] = useState(() => window.innerWidth < 768);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const handler = (e) => setIsMobile(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);
  return isMobile;
}

// ── Mobile Header ─────────────────────────────────────────────────────────────
function MobileHeader({ page, user, onMenuOpen, onProfile }) {
  const pageLabels = {
    home:"Home", dashboard:"Dashboard", mindmap:"Mind Map", viva:"Viva Practice",
    adaptive:"Adaptive AI", explainer:"AI Teacher", gamification:"Achievements",
    progress:"Progress", pomodoro:"Pomodoro", planner:"Planner", notes:"Notes",
    history:"History", settings:"Settings", explainervideo:"Explainer Video",
    multiplayer:"Quiz Battle", reel:"Auto Reel", infographic:"Infographic",
    story:"Story Mode", debate:"Debate Mode", music:"Study Music",
    studygroups:"Study Groups", sharechallenge:"Share & Challenge",
    classroom:"Classroom", peerlearn:"Peer Learning",
  };
  return (
    <header style={{
      position:"fixed", top:0, left:0, right:0, zIndex:300,
      height:56, paddingTop:"env(safe-area-inset-top)",
      background:"rgba(12,15,26,0.95)", backdropFilter:"blur(16px)",
      borderBottom:"1px solid rgba(139,92,246,0.15)",
      display:"flex", alignItems:"center", padding:"0 16px",
      paddingTop:"calc(env(safe-area-inset-top) + 0px)",
      gap:12,
    }}>
      {/* Hamburger */}
      <button onClick={onMenuOpen} style={{ background:"none", border:"none", color:"#9ca3af", fontSize:20, cursor:"pointer", padding:"4px 8px", borderRadius:8, lineHeight:1, flexShrink:0 }}>
        ☰
      </button>
      {/* Logo + page title */}
      <div style={{ display:"flex", alignItems:"center", gap:8, flex:1, minWidth:0 }}>
        <div style={{ width:28, height:28, borderRadius:8, background:"linear-gradient(135deg,#7c3aed,#ec4899)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:14, color:"#fff", fontWeight:800, flexShrink:0 }}>S</div>
        <span style={{ fontSize:15, fontWeight:700, color:"#e2e8f0", fontFamily:"'DM Mono',monospace", overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>
          {pageLabels[page] || "StudyMate AI"}
        </span>
      </div>
      {/* Avatar */}
      <button onClick={onProfile} style={{ width:32, height:32, borderRadius:10, background: user?.avatar?.color ? `linear-gradient(135deg,${user.avatar.color},${user.avatar.color}aa)` : "linear-gradient(135deg,#7c3aed,#4f46e5)", border:"none", display:"flex", alignItems:"center", justifyContent:"center", fontSize:13, color:"#fff", fontWeight:800, cursor:"pointer", flexShrink:0 }}>
        {user?.avatar?.initials || user?.name?.[0] || "S"}
      </button>
    </header>
  );
}

// ── Mobile Drawer (slide-in sidebar) ─────────────────────────────────────────
function MobileDrawer({ open, onClose, page, setPage, user, handleLogout }) {
  // ⚠ All hooks MUST be before any early return (Rules of Hooks)
  const [openGroups, setOpenGroups] = useState({});

  useEffect(() => {
    if (open) document.body.style.overflow = "hidden";
    else document.body.style.overflow = "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  // Reset group expansion when drawer opens
  useEffect(() => {
    if (open) setOpenGroups({});
  }, [open]);

  if (!open) return null;

  const NAV_GROUPS = [
    { id:"home",      icon:"⌂",  label:"Home",       type:"single", page:"home" },
    { id:"dashboard", icon:"◈",  label:"Dashboard",  type:"single", page:"dashboard" },
    { id:"aitools",   icon:"🤖", label:"AI Tools",   type:"group",  color:"#7c3aed",
      items:[
        { id:"mindmap",        icon:"◉",  label:"Mind Map" },
        { id:"viva",           icon:"🎤", label:"Viva Practice" },
        { id:"adaptive",       icon:"🧠", label:"Adaptive AI" },
        { id:"explainer",      icon:"👨‍🏫", label:"AI Teacher" },
        { id:"explainervideo", icon:"🎬", label:"Explainer Video" },
        { id:"reel",           icon:"🎥", label:"Auto Reel" },
        { id:"infographic",    icon:"🖼️", label:"Infographic" },
        { id:"story",          icon:"🗺️", label:"Story Mode" },
        { id:"debate",         icon:"🎭", label:"Debate Mode" },
      ]},
    { id:"studytools", icon:"📚", label:"Study Tools", type:"group", color:"#2563eb",
      items:[
        { id:"pomodoro", icon:"◷", label:"Pomodoro" },
        { id:"planner",  icon:"▦", label:"Planner" },
        { id:"notes",    icon:"✎", label:"Notes" },
        { id:"music",    icon:"🎵", label:"Study Music" },
      ]},
    { id:"games", icon:"🎮", label:"Games & Quizzes", type:"group", color:"#16a34a",
      items:[
        { id:"multiplayer",    icon:"⚔️", label:"Quiz Battle" },
        { id:"sharechallenge", icon:"📤", label:"Share & Challenge" },
      ]},
    { id:"social", icon:"👥", label:"Social Learning", type:"group", color:"#d97706",
      items:[
        { id:"studygroups", icon:"👥", label:"Study Groups" },
        { id:"classroom",   icon:"🏫", label:"Classroom" },
        { id:"peerlearn",   icon:"💬", label:"Peer Learning" },
      ]},
    { id:"progress",      icon:"↗",  label:"Progress",      type:"single", page:"progress" },
    { id:"achievements",  icon:"🏆", label:"Achievements",  type:"single", page:"gamification" },
    { id:"history",       icon:"⊙",  label:"History",       type:"single", page:"history" },
    { id:"settings",      icon:"⚙",  label:"Settings",      type:"single", page:"settings" },
  ];

  // Auto-expand the group that contains the current page
  const activeGroupId = NAV_GROUPS.find(g => g.type === "group" && g.items?.some(i => i.id === page))?.id;

  const toggleGroup = (id) => setOpenGroups(p => ({ ...p, [id]: !p[id] }));
  const navigate = (id) => { setPage(id); onClose(); };

  return (
    <>
      {/* Backdrop */}
      <div onClick={onClose} style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.6)", zIndex:400, backdropFilter:"blur(2px)" }}/>
      {/* Drawer */}
      <div style={{ position:"fixed", top:0, left:0, bottom:0, width:280, background:"#0c0f1a", zIndex:500, display:"flex", flexDirection:"column", boxShadow:"4px 0 32px rgba(0,0,0,0.6)", paddingTop:"env(safe-area-inset-top)", paddingBottom:"env(safe-area-inset-bottom)" }}>
        {/* Header */}
        <div style={{ padding:"16px 16px 12px", borderBottom:"1px solid rgba(139,92,246,0.12)", display:"flex", alignItems:"center", gap:10 }}>
          <div style={{ width:36, height:36, borderRadius:10, background:"linear-gradient(135deg,#7c3aed,#ec4899)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:18, color:"#fff", fontWeight:800 }}>S</div>
          <div style={{ flex:1 }}>
            <div style={{ fontSize:14, fontWeight:700, color:"#e2e8f0", fontFamily:"'DM Mono',monospace" }}>StudyMate AI</div>
            <div style={{ fontSize:10, color:"#6b7280", fontFamily:"'DM Mono',monospace" }}>Study smarter ✨</div>
          </div>
          <button onClick={onClose} style={{ background:"none", border:"none", color:"#4b5563", fontSize:20, cursor:"pointer", padding:4 }}>✕</button>
        </div>

        {/* Nav items */}
        <nav style={{ flex:1, overflowY:"auto", overflowX:"hidden", padding:"8px 8px" }}>
          {NAV_GROUPS.map(g => {
            const isActive = g.type === "single" ? page === g.page : g.items?.some(i => i.id === page);
            const isOpen = openGroups[g.id] !== undefined ? openGroups[g.id] : g.id === activeGroupId;

            if (g.type === "single") return (
              <button key={g.id} onClick={() => navigate(g.page)}
                style={{ display:"flex", alignItems:"center", gap:10, width:"100%", padding:"11px 12px", background:isActive?"rgba(139,92,246,0.18)":"transparent", border:"none", borderRadius:10, cursor:"pointer", color:isActive?"#a78bfa":"#9ca3af", fontFamily:"'DM Mono',monospace", fontSize:13, fontWeight:isActive?600:400, transition:"all 0.15s", marginBottom:2, boxSizing:"border-box", textAlign:"left" }}>
                <span style={{ fontSize:16, width:22, textAlign:"center" }}>{g.icon}</span>
                {g.label}
              </button>
            );

            return (
              <div key={g.id} style={{ marginBottom:2 }}>
                <button onClick={() => toggleGroup(g.id)}
                  style={{ display:"flex", alignItems:"center", gap:10, width:"100%", padding:"11px 12px", background:isActive?`${g.color}22`:"transparent", border:"none", borderRadius:10, cursor:"pointer", color:isActive?g.color:"#9ca3af", fontFamily:"'DM Mono',monospace", fontSize:13, fontWeight:isActive?700:500, transition:"all 0.15s", boxSizing:"border-box", textAlign:"left" }}>
                  <span style={{ fontSize:16, width:22, textAlign:"center" }}>{g.icon}</span>
                  <span style={{ flex:1 }}>{g.label}</span>
                  <span style={{ fontSize:11, background:"rgba(255,255,255,0.07)", color:"#6b7280", padding:"1px 7px", borderRadius:10, fontWeight:700 }}>{g.items.length}</span>
                  <span style={{ fontSize:11, transition:"transform 0.2s", transform:isOpen?"rotate(180deg)":"rotate(0deg)", marginLeft:4 }}>▾</span>
                </button>
                {isOpen && (
                  <div style={{ marginLeft:12, borderLeft:`2px solid ${g.color}33`, paddingLeft:2, marginBottom:4 }}>
                    {g.items.map(item => {
                      const active = page === item.id;
                      return (
                        <button key={item.id} onClick={() => navigate(item.id)}
                          style={{ display:"flex", alignItems:"center", gap:9, width:"100%", padding:"9px 10px 9px 14px", background:active?`${g.color}20`:"transparent", border:"none", borderRadius:8, cursor:"pointer", color:active?g.color:"#6b7280", fontFamily:"'DM Mono',monospace", fontSize:12, fontWeight:active?700:400, transition:"all 0.12s", textAlign:"left", boxSizing:"border-box" }}>
                          <span style={{ fontSize:14, width:18, textAlign:"center" }}>{item.icon}</span>
                          {item.label}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        {/* User card */}
        <div style={{ padding:"10px 12px", borderTop:"1px solid rgba(139,92,246,0.1)", paddingBottom:"calc(10px + env(safe-area-inset-bottom))" }}>
          <div style={{ padding:"10px 12px", background:"rgba(139,92,246,0.08)", borderRadius:10, display:"flex", alignItems:"center", gap:10, marginBottom:user?.isGuest?8:0 }}>
            <div style={{ width:32, height:32, borderRadius:9, background:user?.avatar?.color?`linear-gradient(135deg,${user.avatar.color},${user.avatar.color}aa)`:"linear-gradient(135deg,#7c3aed,#4f46e5)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:13, color:"#fff", fontWeight:800, flexShrink:0 }}>
              {user?.avatar?.initials || user?.name?.[0] || "S"}
            </div>
            <div style={{ flex:1, minWidth:0 }}>
              <div style={{ fontSize:12, color:"#e2e8f0", fontFamily:"'DM Mono',monospace", fontWeight:600, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{user?.name||"Student"}</div>
              <div style={{ fontSize:10, color:"#6b7280", fontFamily:"'DM Mono',monospace" }}>{user?.isGuest?"👤 Guest Mode":"Free Plan"}</div>
            </div>
            <button onClick={handleLogout} style={{ background:"none", border:"none", color:"rgba(255,255,255,0.3)", cursor:"pointer", fontSize:16, padding:"2px 4px" }} onTouchStart={e=>e.target.style.color="#f87171"} onTouchEnd={e=>e.target.style.color="rgba(255,255,255,0.3)"}>⏻</button>
          </div>
          {user?.isGuest && (
            <button onClick={handleLogout} style={{ width:"100%", padding:"9px", borderRadius:8, border:"1px solid rgba(124,58,237,0.3)", background:"rgba(124,58,237,0.08)", color:"#a78bfa", fontSize:12, fontWeight:700, cursor:"pointer", fontFamily:"'DM Mono',monospace" }}>
              → Sign In / Create Account
            </button>
          )}
        </div>
      </div>
    </>
  );
}

// ── Mobile Bottom Navigation ──────────────────────────────────────────────────
function BottomNav({ page, setPage }) {
  return (
    <nav style={{
      position:"fixed", bottom:0, left:0, right:0, zIndex:300,
      background:"rgba(12,15,26,0.97)", backdropFilter:"blur(16px)",
      borderTop:"1px solid rgba(139,92,246,0.15)",
      display:"flex", alignItems:"stretch",
      paddingBottom:"env(safe-area-inset-bottom)",
      height:"calc(56px + env(safe-area-inset-bottom))",
    }}>
      {BOTTOM_NAV.map(item => {
        const active = page === item.id;
        return (
          <button key={item.id} onClick={() => setPage(item.id)} style={{
            flex:1, display:"flex", flexDirection:"column", alignItems:"center",
            justifyContent:"center", gap:3, background:"none", border:"none",
            color:active?"#a78bfa":"#4b5563", cursor:"pointer",
            fontFamily:"'DM Mono',monospace", fontSize:10, fontWeight:active?700:400,
            transition:"all 0.15s", paddingTop:6,
            borderTop:active?"2px solid #7c3aed":"2px solid transparent",
          }}>
            <span style={{ fontSize:active?20:18, transition:"font-size 0.15s" }}>{item.icon}</span>
            <span>{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}

// ── Profile Modal (mobile: logout / user info) ────────────────────────────────
function ProfileModal({ user, handleLogout, onClose }) {
  return (
    <>
      <div onClick={onClose} style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.5)", zIndex:600 }}/>
      <div style={{ position:"fixed", bottom:0, left:0, right:0, zIndex:700, background:"#1a1a2e", borderRadius:"20px 20px 0 0", padding:"20px 20px", paddingBottom:"calc(20px + env(safe-area-inset-bottom))", boxShadow:"0 -8px 40px rgba(0,0,0,0.6)" }}>
        <div style={{ width:40, height:4, background:"rgba(255,255,255,0.15)", borderRadius:4, margin:"0 auto 20px" }}/>
        <div style={{ display:"flex", alignItems:"center", gap:14, marginBottom:20 }}>
          <div style={{ width:48, height:48, borderRadius:14, background:user?.avatar?.color?`linear-gradient(135deg,${user.avatar.color},${user.avatar.color}aa)`:"linear-gradient(135deg,#7c3aed,#4f46e5)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:20, color:"#fff", fontWeight:800 }}>
            {user?.avatar?.initials || user?.name?.[0] || "S"}
          </div>
          <div>
            <div style={{ fontSize:16, fontWeight:700, color:"#e2e8f0", fontFamily:"'DM Mono',monospace" }}>{user?.name||"Student"}</div>
            <div style={{ fontSize:12, color:"#6b7280", fontFamily:"'DM Mono',monospace" }}>{user?.email||""}</div>
            <div style={{ fontSize:11, color:"#a78bfa", fontFamily:"'DM Mono',monospace", marginTop:2 }}>{user?.isGuest?"👤 Guest Mode":"✅ Free Plan"}</div>
          </div>
        </div>
        <button onClick={() => { handleLogout(); onClose(); }} style={{ width:"100%", padding:"14px", borderRadius:12, border:"1px solid rgba(239,68,68,0.3)", background:"rgba(239,68,68,0.08)", color:"#f87171", fontSize:14, fontWeight:700, cursor:"pointer", fontFamily:"'DM Mono',monospace" }}>
          ⏻ Sign Out
        </button>
      </div>
    </>
  );
}

// ── Inner App ─────────────────────────────────────────────────────────────────
function StudyMateApp({ user, handleLogout }) {
  const [page, setPage]           = useState("home");
  const [collapsed, setCollapsed] = useState(false);
  const [toast, setToast]         = useState(null);
  const [studyMaterial, setStudyMaterial] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const isMobile = useIsMobile();

  const [sessionHistory, setSessionHistory] = useState(() => {
    try { return JSON.parse(localStorage.getItem("smai_history") || "[]"); } catch { return []; }
  });
  const [userProgress, setUserProgress] = useState(() => {
    try { return JSON.parse(localStorage.getItem("smai_progress") || "{}"); } catch { return {}; }
  });
  const [settings, setSettings] = useState(() => {
    try {
      const s = JSON.parse(localStorage.getItem("smai_settings") || "{}");
      return { theme:"light", accent:"#7c3aed", font:"System UI", speechRate:0.92, provider:"claude", claudeKey:"", groqKey:"", groqModel:"llama-3.3-70b-versatile", openaiKey:"", openaiModel:"gpt-4o-mini", geminiKey:"", geminiModel:"gemini-1.5-flash", ...s };
    } catch {
      return { theme:"light", accent:"#7c3aed", font:"System UI", speechRate:0.92, provider:"claude", claudeKey:"", groqKey:"", groqModel:"llama-3.3-70b-versatile", openaiKey:"", openaiModel:"gpt-4o-mini", geminiKey:"", geminiModel:"gemini-1.5-flash" };
    }
  });

  const addToast     = useCallback((msg) => setToast(msg), []);
  const addToHistory = useCallback((tool) => {
    setSessionHistory(h => {
      const u = [...h, { tool, date: nowStr() }];
      localStorage.setItem("smai_history", JSON.stringify(u));
      return u;
    });
  }, []);

  useEffect(() => { localStorage.setItem("smai_progress", JSON.stringify(userProgress)); }, [userProgress]);
  useEffect(() => {
    localStorage.setItem("smai_settings", JSON.stringify(settings));
    window.__smai_settings = settings;
  }, [settings]);
  useEffect(() => { window.__smai_settings = settings; }, []);

  // Daily streak
  useEffect(() => {
    const today = new Date().toDateString();
    setUserProgress(p => {
      if (p.lastStudyDay === today) return p;
      const yesterday = new Date(); yesterday.setDate(yesterday.getDate() - 1);
      const streak = p.lastStudyDay === yesterday.toDateString() ? (p.streak || 0) + 1 : 1;
      return { ...p, lastStudyDay: today, streak };
    });
  }, []);

  // Close drawer on page change
  useEffect(() => { setDrawerOpen(false); }, [page]);

  const sideW = isMobile ? 0 : (collapsed ? 58 : 210);

  const fontFamily = settings.font === "System UI"
    ? "-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif"
    : settings.font;

  const pages = {
    home:           <HomePage            addToHistory={addToHistory} addToast={addToast} />,
    dashboard:      <DashboardPage />,
    mindmap:        <MindMapPage         addToast={addToast} />,
    viva:           <VivaPage            addToast={addToast} />,
    adaptive:       <AdaptivePage        addToast={addToast} />,
    explainer:      <TeacherPage         addToast={addToast} />,
    gamification:   <GamificationPage />,
    progress:       <ProgressPage />,
    pomodoro:       <PomodoroPage />,
    planner:        <PlannerPage />,
    notes:          <NotesPage />,
    history:        <HistoryPage />,
    settings:       <SettingsPage />,
    explainervideo: <ExplainerVideoPage  addToast={addToast} />,
    multiplayer:    <MultiplayerQuizPage addToast={addToast} />,
    reel:           <AutoReelPage        addToast={addToast} />,
    infographic:    <InfographicPage     addToast={addToast} />,
    story:          <StoryModePage       addToast={addToast} />,
    debate:         <DebateModePage      addToast={addToast} />,
    music:          <StudyMusicPage      addToast={addToast} />,
    studygroups:    <StudyGroupsPage     addToast={addToast} />,
    sharechallenge: <ShareChallengePage  addToast={addToast} />,
    classroom:      <ClassroomPage       addToast={addToast} />,
    peerlearn:      <PeerLearningPage    addToast={addToast} />,
  };

  return (
    <AppContext.Provider value={{ studyMaterial, setStudyMaterial, sessionHistory, setSessionHistory, userProgress, setUserProgress, settings, setSettings, user, handleLogout }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500;600;700&family=Sora:wght@400;600;700;800&display=swap');
        * { box-sizing: border-box; }
        html, body { margin:0; height:100%; overflow:hidden; overscroll-behavior:none; }
        #root { height:100%; }
        body { font-family: ${fontFamily}; background:#f5f3ff; }
        @keyframes spin    { to { transform:rotate(360deg); } }
        @keyframes toastIn { from{transform:translateY(20px);opacity:0;} to{transform:translateY(0);opacity:1;} }
        @keyframes bounce  { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-5px)} }
        @keyframes pulse   { 0%,100%{opacity:1} 50%{opacity:0.4} }
        ::-webkit-scrollbar { width:4px; height:4px; }
        ::-webkit-scrollbar-thumb { background:rgba(139,92,246,0.25); border-radius:99px; }
        textarea, input, select { font-family:inherit; }
        /* Touch targets — min 44px on mobile */
        @media (max-width:767px) {
          button { min-height:36px; }
          input, select, textarea { font-size:16px !important; } /* prevent iOS zoom */
        }
      `}</style>

      {/* ── DESKTOP: fixed sidebar ── */}
      {!isMobile && (
        <Sidebar page={page} setPage={setPage} collapsed={collapsed} setCollapsed={setCollapsed} user={user} handleLogout={handleLogout} NAV={NAV} />
      )}

      {/* ── MOBILE: top header + slide-in drawer ── */}
      {isMobile && (
        <>
          <MobileHeader page={page} user={user} onMenuOpen={() => setDrawerOpen(true)} onProfile={() => setProfileOpen(true)} />
          <MobileDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} page={page} setPage={setPage} user={user} handleLogout={handleLogout} />
          {profileOpen && <ProfileModal user={user} handleLogout={handleLogout} onClose={() => setProfileOpen(false)} />}
        </>
      )}

      {/* ── MAIN CONTENT ── */}
      <main style={{
        marginLeft: sideW,
        minHeight: "100vh",
        height: "100%",
        overflowY: "auto",
        overflowX: "hidden",
        background: "#f5f3ff",
        // On mobile: push content below header and above bottom nav
        paddingTop:  isMobile ? "calc(56px + env(safe-area-inset-top) + 16px)" : "26px",
        paddingBottom: isMobile ? "calc(56px + env(safe-area-inset-bottom) + 16px)" : "26px",
        paddingLeft:  isMobile ? 16 : 30,
        paddingRight: isMobile ? 16 : 30,
        transition: "margin-left 0.22s ease",
        WebkitOverflowScrolling: "touch",
      }}>
        <div style={{ maxWidth: isMobile ? "100%" : 860, margin:"0 auto" }}>
          {/* Page header — hide on mobile (shown in top bar instead) */}
          {!isMobile && (
            <div style={{ marginBottom:22 }}>
              <h1 style={{ margin:0, fontSize:24, fontWeight:800, fontFamily:"'DM Mono',monospace", color:"#111827", letterSpacing:-0.5 }}>
                {NAV.find(n => n.id === page)?.label || "Home"}
              </h1>
              <div style={{ fontSize:11, color:"#9ca3af", marginTop:2, fontFamily:"'DM Mono',monospace" }}>
                {nowStr()} · {userProgress.xp || 0} XP · Level {Math.floor((userProgress.xp || 0) / 100) + 1}
              </div>
            </div>
          )}

          {/* XP bar on mobile */}
          {isMobile && (
            <div style={{ marginBottom:14, display:"flex", alignItems:"center", gap:8 }}>
              <span style={{ fontSize:11, color:"#9ca3af", fontFamily:"'DM Mono',monospace", flexShrink:0 }}>
                {userProgress.xp || 0} XP · Lv {Math.floor((userProgress.xp || 0) / 100) + 1}
              </span>
              <div style={{ flex:1, height:4, background:"rgba(139,92,246,0.15)", borderRadius:4, overflow:"hidden" }}>
                <div style={{ height:"100%", width:`${((userProgress.xp||0)%100)}%`, background:"linear-gradient(90deg,#7c3aed,#ec4899)", borderRadius:4, transition:"width 0.4s" }}/>
              </div>
            </div>
          )}

          {pages[page] || pages.home}
        </div>
      </main>

      {/* ── MOBILE: Bottom nav ── */}
      {isMobile && <BottomNav page={page} setPage={setPage} />}

      {toast && <Toast msg={toast} onClose={() => setToast(null)} />}
    </AppContext.Provider>
  );
}

// ── Root ──────────────────────────────────────────────────────────────────────
export default function App() {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem("smai_user") || "null"); } catch { return null; }
  });

  const handleLogin = (userData) => {
    localStorage.setItem("smai_user", JSON.stringify(userData));
    setUser(userData);
  };

  const handleLogout = () => {
    localStorage.removeItem("smai_user");
    setUser(null);
  };

  // Register service worker for PWA
  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
  }, []);

  if (!user) {
    return (
      <>
        <style>{`
          @import url('https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500;600;700&family=Sora:wght@400;600;700;800&display=swap');
          * { box-sizing:border-box; }
          html, body { margin:0; height:100%; overflow:hidden; overscroll-behavior:none; }
          #root { height:100%; overflow-y:auto; }
          body { margin:0; }
          @keyframes spin        { to { transform:rotate(360deg); } }
          @keyframes authSlideUp { from{opacity:0;transform:translateY(32px) scale(0.97);}to{opacity:1;transform:translateY(0) scale(1);} }
          @keyframes authFadeIn  { from{opacity:0;}to{opacity:1;} }
          @keyframes shimmer     { 0%{background-position:-200% center}100%{background-position:200% center} }
          @keyframes logoPulse   { 0%,100%{box-shadow:0 0 0 0 rgba(124,58,237,0.4)}50%{box-shadow:0 0 0 16px rgba(124,58,237,0)} }
          @keyframes float0 { 0%,100%{transform:translateY(0) scale(1)}50%{transform:translateY(-30px) scale(1.05)} }
          @keyframes float1 { 0%,100%{transform:translateY(0) scale(1)}50%{transform:translateY(25px) scale(0.95)} }
          @keyframes float2 { 0%,100%{transform:translateY(0) scale(1)}50%{transform:translateY(-20px) scale(1.08)} }
          .auth-input:focus { border-color:rgba(139,92,246,0.7)!important; box-shadow:0 0 0 3px rgba(139,92,246,0.15)!important; }
          .auth-input::placeholder { color:rgba(255,255,255,0.3); }
          .feature-chip:hover { background:rgba(139,92,246,0.15)!important; transform:translateX(4px); }
          /* Mobile auth: stack panels vertically */
          @media (max-width:767px) {
            input, select, textarea { font-size:16px !important; }
          }
        `}</style>
        <AuthPage onLogin={handleLogin} />
      </>
    );
  }

  return <StudyMateApp user={user} handleLogout={handleLogout} />;
}
