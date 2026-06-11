import { useState, useRef, useEffect } from "react";

// ─── EMAILJS CONFIG ────────────────────────────────────────────────────────────
// 1. Go to https://www.emailjs.com → create free account
// 2. Add an Email Service (Gmail, Outlook, etc.) → copy Service ID below
// 3. Create an Email Template with variables: {{to_email}}, {{to_name}}, {{otp_code}}, {{app_name}}
//    Template subject: "Your StudyMate AI Password Reset Code"
//    Template body:  Hi {{to_name}}, your reset code is: {{otp_code}}  (valid 10 min)
// 4. Copy your Public Key (Account → API Keys) below
const EMAILJS_SERVICE_ID  = "YOUR_SERVICE_ID";   // 🔴 replace
const EMAILJS_TEMPLATE_ID = "YOUR_TEMPLATE_ID";  // 🔴 replace
const EMAILJS_PUBLIC_KEY  = "YOUR_PUBLIC_KEY";   // 🔴 replace

// ─── HELPERS ──────────────────────────────────────────────────────────────────
const getAccounts = () => {
  try { return JSON.parse(localStorage.getItem("smai_accounts") || "{}"); } catch { return {}; }
};
const saveAccounts = (acc) => localStorage.setItem("smai_accounts", JSON.stringify(acc));

const generateOTP = () => String(Math.floor(100000 + Math.random() * 900000));

async function sendOTPEmail(toEmail, toName, otpCode) {
  // Dynamically load EmailJS SDK
  if (!window.emailjs) {
    await new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = "https://cdn.jsdelivr.net/npm/@emailjs/browser@4/dist/email.min.js";
      s.onload = resolve; s.onerror = reject;
      document.head.appendChild(s);
    });
    window.emailjs.init({ publicKey: EMAILJS_PUBLIC_KEY });
  }
  return window.emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, {
    to_email: toEmail,
    to_name:  toName || toEmail.split("@")[0],
    otp_code: otpCode,
    app_name: "StudyMate AI",
  });
}

// ─── PARTICLES ────────────────────────────────────────────────────────────────
function FloatingParticles() {
  const canvasRef = useRef();
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let W = canvas.width = window.innerWidth;
    let H = canvas.height = window.innerHeight;
    const particles = Array.from({ length: 70 }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      r: Math.random() * 2.5 + 0.5,
      vx: (Math.random() - 0.5) * 0.6, vy: -(Math.random() * 0.5 + 0.2),
      alpha: Math.random() * 0.5 + 0.1,
      color: ["#c084fc","#818cf8","#38bdf8","#f472b6","#fb923c"][Math.floor(Math.random()*5)],
      pulse: Math.random() * Math.PI * 2,
    }));
    let raf;
    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      particles.forEach(p => {
        p.x += p.vx; p.y += p.vy; p.pulse += 0.03;
        if (p.y < -5) { p.y = H + 5; p.x = Math.random() * W; }
        if (p.x < -5) p.x = W + 5; if (p.x > W + 5) p.x = -5;
        ctx.save(); ctx.globalAlpha = p.alpha * (0.6 + Math.sin(p.pulse) * 0.4);
        ctx.fillStyle = p.color; ctx.shadowColor = p.color; ctx.shadowBlur = 8;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      });
      raf = requestAnimationFrame(draw);
    };
    draw();
    const resize = () => { W = canvas.width = window.innerWidth; H = canvas.height = window.innerHeight; };
    window.addEventListener("resize", resize);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); };
  }, []);
  return <canvas ref={canvasRef} style={{ position:"fixed", inset:0, pointerEvents:"none", zIndex:0 }} />;
}

// ─── SHARED STYLES ────────────────────────────────────────────────────────────
const inputStyle = (hasError) => ({
  width:"100%", padding:"13px 16px", borderRadius:12,
  border:`1.5px solid ${hasError ? "#ef4444" : "rgba(139,92,246,0.2)"}`,
  background:"rgba(255,255,255,0.07)", color:"#fff",
  fontSize:14, fontFamily:"inherit", outline:"none",
  transition:"border-color 0.2s, box-shadow 0.2s",
  boxSizing:"border-box",
});

const labelStyle = {
  fontSize:11, fontWeight:600, color:"rgba(255,255,255,0.5)",
  fontFamily:"'DM Mono',monospace", display:"block", marginBottom:6, letterSpacing:0.5,
};

const errorStyle = { fontSize:11, color:"#f87171", marginTop:4, fontFamily:"'DM Mono',monospace" };

const btnPrimary = (loading) => ({
  width:"100%", marginTop:24, padding:"14px", borderRadius:14, border:"none",
  background: loading ? "rgba(124,58,237,0.5)" : "linear-gradient(135deg,#7c3aed,#ec4899)",
  color:"#fff", fontSize:15, fontWeight:700,
  cursor: loading ? "not-allowed" : "pointer",
  fontFamily:"'Sora',sans-serif",
  boxShadow: loading ? "none" : "0 6px 24px rgba(124,58,237,0.5)",
  transition:"all 0.25s", display:"flex", alignItems:"center", justifyContent:"center", gap:10,
});

const Spinner = () => (
  <div style={{ width:16,height:16,borderRadius:"50%",border:"2px solid rgba(255,255,255,0.3)",borderTopColor:"#fff",animation:"spin 0.8s linear infinite" }}/>
);

// ─── SCREEN 1: LOGIN ──────────────────────────────────────────────────────────
function LoginScreen({ onLogin, onGoSignup, onGoForgot }) {
  const [form, setForm]     = useState({ email:"", password:"" });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const set = (k, v) => { setForm(f=>({...f,[k]:v})); setErrors(e=>({...e,[k]:""})); };

  const handleSubmit = async () => {
    const e = {};
    if (!form.email.trim())                     e.email    = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email    = "Enter a valid email";
    if (!form.password)                          e.password = "Password is required";
    if (Object.keys(e).length) { setErrors(e); return; }

    setLoading(true);
    await new Promise(r => setTimeout(r, 900));
    const accounts = getAccounts();
    const acc = accounts[form.email.toLowerCase()];
    if (!acc) {
      setErrors({ email:"No account found. Sign up first!" });
      setLoading(false); return;
    }
    if (acc.password !== form.password) {
      setErrors({ password:"Wrong password" });
      setLoading(false); return;
    }
    onLogin({ name: acc.name, email: form.email.toLowerCase(), avatar: acc.avatar });
    setLoading(false);
  };

  return (
    <>
      <div style={{ marginBottom:28 }}>
        <h2 style={{ margin:"0 0 4px", fontSize:24, fontWeight:800, color:"#fff", fontFamily:"'Sora',sans-serif" }}>Welcome back! 👋</h2>
        <p style={{ margin:0, fontSize:13, color:"rgba(255,255,255,0.4)", fontFamily:"'DM Mono',monospace" }}>Sign in to continue your learning journey</p>
      </div>

      <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
        <div>
          <label style={labelStyle}>EMAIL</label>
          <input className="auth-input" style={inputStyle(errors.email)} type="email"
            placeholder="you@example.com" value={form.email}
            onChange={e=>set("email",e.target.value)}
            onKeyDown={e=>e.key==="Enter"&&handleSubmit()} />
          {errors.email && <div style={errorStyle}>⚠ {errors.email}</div>}
        </div>

        <div>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:6 }}>
            <label style={{...labelStyle, marginBottom:0}}>PASSWORD</label>
            <button onClick={onGoForgot} style={{ background:"none", border:"none", color:"#a78bfa", fontSize:11, cursor:"pointer", fontFamily:"'DM Mono',monospace", padding:0 }}>
              Forgot password?
            </button>
          </div>
          <div style={{ position:"relative" }}>
            <input className="auth-input" style={{...inputStyle(errors.password), paddingRight:48}}
              type={showPass?"text":"password"} placeholder="Your password"
              value={form.password} onChange={e=>set("password",e.target.value)}
              onKeyDown={e=>e.key==="Enter"&&handleSubmit()} />
            <button onClick={()=>setShowPass(s=>!s)} style={{ position:"absolute", right:14, top:"50%", transform:"translateY(-50%)", background:"none", border:"none", color:"rgba(255,255,255,0.4)", cursor:"pointer", fontSize:16, padding:0 }}>
              {showPass?"🙈":"👁"}
            </button>
          </div>
          {errors.password && <div style={errorStyle}>⚠ {errors.password}</div>}
        </div>
      </div>

      <button onClick={handleSubmit} disabled={loading} style={btnPrimary(loading)}>
        {loading ? <><Spinner/>Signing in...</> : "Sign In →"}
      </button>

      <div style={{ display:"flex", alignItems:"center", gap:12, margin:"22px 0" }}>
        <div style={{ flex:1, height:1, background:"rgba(255,255,255,0.1)" }}/>
        <span style={{ fontSize:11, color:"rgba(255,255,255,0.3)", fontFamily:"'DM Mono',monospace" }}>or continue as</span>
        <div style={{ flex:1, height:1, background:"rgba(255,255,255,0.1)" }}/>
      </div>

      <button onClick={()=>onLogin({ name:"Guest", email:"guest@smai.app", avatar:{ initials:"G", color:"#6b7280" }, isGuest:true })}
        style={{ width:"100%", padding:"12px", borderRadius:14, border:"1.5px solid rgba(255,255,255,0.12)", background:"rgba(255,255,255,0.04)", color:"rgba(255,255,255,0.6)", fontSize:13, fontWeight:600, cursor:"pointer", fontFamily:"'Sora',sans-serif", transition:"all 0.2s" }}>
        👤 Continue as Guest
      </button>

      <p style={{ textAlign:"center", fontSize:12, color:"rgba(255,255,255,0.35)", fontFamily:"'DM Mono',monospace", margin:"18px 0 0" }}>
        Don't have an account?{" "}
        <button onClick={onGoSignup} style={{ background:"none", border:"none", color:"#a78bfa", fontSize:12, cursor:"pointer", fontFamily:"'DM Mono',monospace", padding:0, textDecoration:"underline" }}>
          Sign up free
        </button>
      </p>
    </>
  );
}

// ─── SCREEN 2: SIGNUP ─────────────────────────────────────────────────────────
function SignupScreen({ onLogin, onGoLogin }) {
  const [form, setForm]     = useState({ name:"", email:"", password:"", confirm:"" });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const set = (k, v) => { setForm(f=>({...f,[k]:v})); setErrors(e=>({...e,[k]:""})); };

  const handleSubmit = async () => {
    const e = {};
    if (!form.name.trim())                       e.name     = "Name is required";
    if (!form.email.trim())                      e.email    = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(form.email))  e.email    = "Enter a valid email";
    if (!form.password)                           e.password = "Password is required";
    else if (form.password.length < 6)            e.password = "Min 6 characters";
    if (form.password !== form.confirm)           e.confirm  = "Passwords don't match";
    if (Object.keys(e).length) { setErrors(e); return; }

    setLoading(true);
    await new Promise(r => setTimeout(r, 900));
    const accounts = getAccounts();
    if (accounts[form.email.toLowerCase()]) {
      setErrors({ email:"Account already exists. Log in!" });
      setLoading(false); return;
    }
    const initials = form.name.trim().split(" ").map(w=>w[0]).join("").toUpperCase().slice(0,2);
    const colors   = ["#7c3aed","#0ea5e9","#ec4899","#f97316","#10b981","#f59e0b"];
    const avatar   = { initials, color: colors[Math.floor(Math.random()*colors.length)] };
    accounts[form.email.toLowerCase()] = { name: form.name.trim(), password: form.password, avatar };
    saveAccounts(accounts);
    onLogin({ name: form.name.trim(), email: form.email.toLowerCase(), avatar });
    setLoading(false);
  };

  return (
    <>
      <div style={{ marginBottom:28 }}>
        <h2 style={{ margin:"0 0 4px", fontSize:24, fontWeight:800, color:"#fff", fontFamily:"'Sora',sans-serif" }}>Join Study Mate AI 🚀</h2>
        <p style={{ margin:0, fontSize:13, color:"rgba(255,255,255,0.4)", fontFamily:"'DM Mono',monospace" }}>Create your free account — takes 30 seconds</p>
      </div>

      <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
        <div>
          <label style={labelStyle}>FULL NAME</label>
          <input className="auth-input" style={inputStyle(errors.name)} placeholder="Your name"
            value={form.name} onChange={e=>set("name",e.target.value)}
            onKeyDown={e=>e.key==="Enter"&&handleSubmit()} />
          {errors.name && <div style={errorStyle}>⚠ {errors.name}</div>}
        </div>
        <div>
          <label style={labelStyle}>EMAIL</label>
          <input className="auth-input" style={inputStyle(errors.email)} type="email"
            placeholder="you@example.com" value={form.email}
            onChange={e=>set("email",e.target.value)}
            onKeyDown={e=>e.key==="Enter"&&handleSubmit()} />
          {errors.email && <div style={errorStyle}>⚠ {errors.email}</div>}
        </div>
        <div>
          <label style={labelStyle}>PASSWORD</label>
          <div style={{ position:"relative" }}>
            <input className="auth-input" style={{...inputStyle(errors.password), paddingRight:48}}
              type={showPass?"text":"password"} placeholder="Min 6 characters"
              value={form.password} onChange={e=>set("password",e.target.value)}
              onKeyDown={e=>e.key==="Enter"&&handleSubmit()} />
            <button onClick={()=>setShowPass(s=>!s)} style={{ position:"absolute", right:14, top:"50%", transform:"translateY(-50%)", background:"none", border:"none", color:"rgba(255,255,255,0.4)", cursor:"pointer", fontSize:16, padding:0 }}>
              {showPass?"🙈":"👁"}
            </button>
          </div>
          {errors.password && <div style={errorStyle}>⚠ {errors.password}</div>}
        </div>
        <div>
          <label style={labelStyle}>CONFIRM PASSWORD</label>
          <input className="auth-input" style={inputStyle(errors.confirm)}
            type={showPass?"text":"password"} placeholder="Repeat password"
            value={form.confirm} onChange={e=>set("confirm",e.target.value)}
            onKeyDown={e=>e.key==="Enter"&&handleSubmit()} />
          {errors.confirm && <div style={errorStyle}>⚠ {errors.confirm}</div>}
        </div>
      </div>

      <button onClick={handleSubmit} disabled={loading} style={btnPrimary(loading)}>
        {loading ? <><Spinner/>Creating account...</> : "Create My Account →"}
      </button>

      <p style={{ textAlign:"center", fontSize:12, color:"rgba(255,255,255,0.35)", fontFamily:"'DM Mono',monospace", margin:"18px 0 0" }}>
        Already have an account?{" "}
        <button onClick={onGoLogin} style={{ background:"none", border:"none", color:"#a78bfa", fontSize:12, cursor:"pointer", fontFamily:"'DM Mono',monospace", padding:0, textDecoration:"underline" }}>
          Sign in
        </button>
      </p>
    </>
  );
}

// ─── SCREEN 3: FORGOT PASSWORD — enter email ──────────────────────────────────
function ForgotScreen({ onCodeSent, onGoLogin }) {
  const [email, setEmail]   = useState("");
  const [error, setError]   = useState("");
  const [loading, setLoading] = useState(false);
  const [info, setInfo]     = useState("");

  const handleSend = async () => {
    setError(""); setInfo("");
    if (!email.trim())                     { setError("Email is required"); return; }
    if (!/\S+@\S+\.\S+/.test(email))      { setError("Enter a valid email"); return; }

    const accounts = getAccounts();
    if (!accounts[email.toLowerCase()]) {
      setError("No account found with this email.");
      return;
    }

    setLoading(true);
    const otp = generateOTP();
    // Store OTP with 10-min expiry
    const otpData = { code: otp, expiry: Date.now() + 10 * 60 * 1000, email: email.toLowerCase() };
    localStorage.setItem("smai_otp", JSON.stringify(otpData));

    try {
      await sendOTPEmail(email.toLowerCase(), accounts[email.toLowerCase()].name, otp);
      setInfo("Code sent! Check your inbox.");
      setTimeout(() => onCodeSent(email.toLowerCase()), 1200);
    } catch (err) {
      console.error("EmailJS error:", err);
      // For demo / if EmailJS not configured — still advance but show code in console
      console.warn("📬 Demo OTP (configure EmailJS to send real emails):", otp);
      setInfo(`Code generated! (Check browser console for demo code)`);
      setTimeout(() => onCodeSent(email.toLowerCase()), 1500);
    }
    setLoading(false);
  };

  return (
    <>
      <div style={{ marginBottom:28 }}>
        <button onClick={onGoLogin} style={{ background:"none", border:"none", color:"rgba(255,255,255,0.4)", fontSize:12, cursor:"pointer", fontFamily:"'DM Mono',monospace", padding:0, marginBottom:12, display:"flex", alignItems:"center", gap:6 }}>
          ← Back to Sign In
        </button>
        <h2 style={{ margin:"0 0 4px", fontSize:24, fontWeight:800, color:"#fff", fontFamily:"'Sora',sans-serif" }}>Forgot Password? 🔑</h2>
        <p style={{ margin:0, fontSize:13, color:"rgba(255,255,255,0.4)", fontFamily:"'DM Mono',monospace" }}>We'll send a 6-digit reset code to your email</p>
      </div>

      <div>
        <label style={labelStyle}>YOUR EMAIL ADDRESS</label>
        <input className="auth-input" style={inputStyle(!!error)} type="email"
          placeholder="you@example.com" value={email}
          onChange={e=>{ setEmail(e.target.value); setError(""); }}
          onKeyDown={e=>e.key==="Enter"&&handleSend()} />
        {error && <div style={errorStyle}>⚠ {error}</div>}
        {info  && <div style={{ fontSize:11, color:"#34d399", marginTop:6, fontFamily:"'DM Mono',monospace" }}>✅ {info}</div>}
      </div>

      <button onClick={handleSend} disabled={loading} style={btnPrimary(loading)}>
        {loading ? <><Spinner/>Sending code...</> : "Send Reset Code →"}
      </button>

      {/* Visual hint */}
      <div style={{ marginTop:20, padding:"14px 16px", borderRadius:12, background:"rgba(139,92,246,0.1)", border:"1px solid rgba(139,92,246,0.2)" }}>
        <p style={{ margin:0, fontSize:11, color:"rgba(255,255,255,0.5)", fontFamily:"'DM Mono',monospace", lineHeight:1.7 }}>
          📬 A 6-digit code will be sent to your email address.<br/>
          The code is valid for <strong style={{ color:"#a78bfa" }}>10 minutes</strong>.
        </p>
      </div>
    </>
  );
}

// ─── SCREEN 4: VERIFY CODE + SET NEW PASSWORD ─────────────────────────────────
function ResetScreen({ email, onReset, onGoLogin }) {
  const [code, setCode]         = useState(["","","","","",""]);
  const [newPass, setNewPass]   = useState("");
  const [confirmPass, setConfirmPass] = useState("");
  const [errors, setErrors]     = useState({});
  const [loading, setLoading]   = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [resending, setResending] = useState(false);
  const [resendMsg, setResendMsg] = useState("");
  const [countdown, setCountdown] = useState(60);
  const inputRefs = useRef([]);

  // Countdown timer for resend
  useEffect(() => {
    if (countdown <= 0) return;
    const t = setInterval(() => setCountdown(c => c - 1), 1000);
    return () => clearInterval(t);
  }, [countdown]);

  const handleDigit = (i, val) => {
    if (!/^\d?$/.test(val)) return;
    const next = [...code];
    next[i] = val;
    setCode(next);
    setErrors(e=>({...e, code:""}));
    if (val && i < 5) inputRefs.current[i+1]?.focus();
  };

  const handleKeyDown = (i, e) => {
    if (e.key === "Backspace" && !code[i] && i > 0) inputRefs.current[i-1]?.focus();
  };

  const handlePaste = (e) => {
    const text = e.clipboardData.getData("text").replace(/\D/g,"").slice(0,6);
    if (text.length === 6) {
      setCode(text.split(""));
      inputRefs.current[5]?.focus();
    }
    e.preventDefault();
  };

  const handleResend = async () => {
    setResending(true); setResendMsg("");
    const accounts = getAccounts();
    const otp = generateOTP();
    const otpData = { code: otp, expiry: Date.now() + 10 * 60 * 1000, email };
    localStorage.setItem("smai_otp", JSON.stringify(otpData));
    try {
      await sendOTPEmail(email, accounts[email]?.name || email, otp);
      setResendMsg("New code sent! Check your inbox.");
    } catch {
      console.warn("📬 New Demo OTP:", otp);
      setResendMsg("New code generated! (Check browser console for demo)");
    }
    setCountdown(60);
    setResending(false);
  };

  const handleReset = async () => {
    const e = {};
    const enteredCode = code.join("");
    if (enteredCode.length < 6)     e.code    = "Enter the full 6-digit code";
    if (!newPass)                    e.newPass = "New password is required";
    else if (newPass.length < 6)     e.newPass = "Min 6 characters";
    if (newPass !== confirmPass)     e.confirm = "Passwords don't match";
    if (Object.keys(e).length) { setErrors(e); return; }

    // Verify OTP
    try {
      const stored = JSON.parse(localStorage.getItem("smai_otp") || "{}");
      if (!stored.code) { setErrors({ code:"Code expired. Request a new one." }); return; }
      if (stored.email !== email) { setErrors({ code:"Code mismatch. Request a new one." }); return; }
      if (Date.now() > stored.expiry) { setErrors({ code:"Code expired. Request a new one." }); return; }
      if (stored.code !== enteredCode) { setErrors({ code:"Incorrect code. Try again." }); return; }
    } catch { setErrors({ code:"Something went wrong. Try again." }); return; }

    setLoading(true);
    await new Promise(r => setTimeout(r, 900));

    // Update password
    const accounts = getAccounts();
    if (accounts[email]) {
      accounts[email].password = newPass;
      saveAccounts(accounts);
    }
    localStorage.removeItem("smai_otp");

    setLoading(false);
    onReset(); // go back to login with success message
  };

  return (
    <>
      <div style={{ marginBottom:24 }}>
        <button onClick={onGoLogin} style={{ background:"none", border:"none", color:"rgba(255,255,255,0.4)", fontSize:12, cursor:"pointer", fontFamily:"'DM Mono',monospace", padding:0, marginBottom:12, display:"flex", alignItems:"center", gap:6 }}>
          ← Back to Sign In
        </button>
        <h2 style={{ margin:"0 0 4px", fontSize:24, fontWeight:800, color:"#fff", fontFamily:"'Sora',sans-serif" }}>Enter Reset Code ✉️</h2>
        <p style={{ margin:0, fontSize:13, color:"rgba(255,255,255,0.4)", fontFamily:"'DM Mono',monospace" }}>
          Code sent to <span style={{ color:"#a78bfa" }}>{email}</span>
        </p>
      </div>

      {/* OTP digit boxes */}
      <div>
        <label style={labelStyle}>6-DIGIT CODE</label>
        <div style={{ display:"flex", gap:8, marginBottom:4 }} onPaste={handlePaste}>
          {code.map((d, i) => (
            <input
              key={i}
              ref={el => inputRefs.current[i] = el}
              type="text" inputMode="numeric" maxLength={1}
              value={d}
              onChange={e => handleDigit(i, e.target.value)}
              onKeyDown={e => handleKeyDown(i, e)}
              style={{
                width:44, height:52, textAlign:"center", fontSize:22, fontWeight:700,
                borderRadius:12, border:`2px solid ${errors.code ? "#ef4444" : d ? "#7c3aed" : "rgba(139,92,246,0.25)"}`,
                background: d ? "rgba(124,58,237,0.2)" : "rgba(255,255,255,0.06)",
                color:"#fff", outline:"none", fontFamily:"'DM Mono',monospace",
                transition:"all 0.15s", caretColor:"transparent",
              }}
            />
          ))}
        </div>
        {errors.code && <div style={errorStyle}>⚠ {errors.code}</div>}

        {/* Resend row */}
        <div style={{ display:"flex", alignItems:"center", gap:8, marginTop:10 }}>
          {countdown > 0
            ? <span style={{ fontSize:11, color:"rgba(255,255,255,0.35)", fontFamily:"'DM Mono',monospace" }}>Resend in {countdown}s</span>
            : <button onClick={handleResend} disabled={resending} style={{ background:"none", border:"none", color:"#a78bfa", fontSize:11, cursor:"pointer", fontFamily:"'DM Mono',monospace", padding:0, textDecoration:"underline" }}>
                {resending ? "Sending..." : "Resend code"}
              </button>
          }
          {resendMsg && <span style={{ fontSize:11, color:"#34d399", fontFamily:"'DM Mono',monospace" }}>✅ {resendMsg}</span>}
        </div>
      </div>

      {/* New password fields */}
      <div style={{ display:"flex", flexDirection:"column", gap:14, marginTop:18 }}>
        <div>
          <label style={labelStyle}>NEW PASSWORD</label>
          <div style={{ position:"relative" }}>
            <input className="auth-input" style={{...inputStyle(errors.newPass), paddingRight:48}}
              type={showPass?"text":"password"} placeholder="Min 6 characters"
              value={newPass} onChange={e=>{ setNewPass(e.target.value); setErrors(er=>({...er,newPass:""})); }} />
            <button onClick={()=>setShowPass(s=>!s)} style={{ position:"absolute", right:14, top:"50%", transform:"translateY(-50%)", background:"none", border:"none", color:"rgba(255,255,255,0.4)", cursor:"pointer", fontSize:16, padding:0 }}>
              {showPass?"🙈":"👁"}
            </button>
          </div>
          {errors.newPass && <div style={errorStyle}>⚠ {errors.newPass}</div>}
        </div>
        <div>
          <label style={labelStyle}>CONFIRM NEW PASSWORD</label>
          <input className="auth-input" style={inputStyle(errors.confirm)}
            type={showPass?"text":"password"} placeholder="Repeat new password"
            value={confirmPass} onChange={e=>{ setConfirmPass(e.target.value); setErrors(er=>({...er,confirm:""})); }} />
          {errors.confirm && <div style={errorStyle}>⚠ {errors.confirm}</div>}
        </div>
      </div>

      <button onClick={handleReset} disabled={loading} style={btnPrimary(loading)}>
        {loading ? <><Spinner/>Resetting password...</> : "Reset Password →"}
      </button>
    </>
  );
}

// ─── SUCCESS TOAST ────────────────────────────────────────────────────────────
function SuccessBanner({ message }) {
  return (
    <div style={{ padding:"12px 16px", borderRadius:12, background:"rgba(16,185,129,0.15)", border:"1px solid rgba(16,185,129,0.3)", marginBottom:20, display:"flex", alignItems:"center", gap:10 }}>
      <span style={{ fontSize:18 }}>✅</span>
      <span style={{ fontSize:13, color:"#34d399", fontFamily:"'DM Mono',monospace" }}>{message}</span>
    </div>
  );
}

// ─── LEFT PANEL BRANDING ──────────────────────────────────────────────────────
const FEATURES = [
  { icon:"🧠", text:"AI-powered study tools" },
  { icon:"🎬", text:"Cinematic study reels" },
  { icon:"⚡", text:"Instant quiz & flashcards" },
  { icon:"🗺️", text:"Visual mind maps" },
  { icon:"🏆", text:"XP & level system" },
  { icon:"🌍", text:"Multilingual support" },
];

function LeftPanel({ mounted }) {
  return (
    <div className="auth-left-panel" style={{ flex:1, minWidth:300, display:"flex", flexDirection:"column", justifyContent:"center", padding:"clamp(24px,5vw,60px) clamp(20px,5vw,56px)", position:"relative", zIndex:1, animation: mounted ? "authFadeIn 0.8s ease" : "none", opacity: mounted ? 1 : 0 }}>
      <div style={{ display:"flex", alignItems:"center", gap:14, marginBottom:52 }}>
        <div style={{ width:52, height:52, borderRadius:16, background:"linear-gradient(135deg,#7c3aed,#ec4899)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:26, animation:"logoPulse 3s infinite", flexShrink:0 }}>S</div>
        <div>
          <div style={{ fontSize:22, fontWeight:800, color:"#fff", fontFamily:"'Sora',sans-serif", letterSpacing:-0.5 }}>Study Mate AI</div>
          <div style={{ fontSize:12, color:"rgba(255,255,255,0.45)", fontFamily:"'DM Mono',monospace" }}>Study smarter ✨</div>
        </div>
      </div>
      <h1 style={{ fontSize:48, fontWeight:800, color:"#fff", fontFamily:"'Sora',sans-serif", lineHeight:1.15, margin:"0 0 16px", letterSpacing:-1.5 }}>
        Learn faster.<br/>
        <span style={{ background:"linear-gradient(90deg,#c084fc,#f472b6,#fb923c)", WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent", backgroundClip:"text", backgroundSize:"200%", animation:"shimmer 3s linear infinite" }}>
          Score higher.
        </span>
      </h1>
      <p style={{ fontSize:16, color:"rgba(255,255,255,0.55)", fontFamily:"'Sora',sans-serif", lineHeight:1.7, margin:"0 0 44px", maxWidth:420 }}>
        Your AI-powered study companion — from notes to knowledge in minutes.
      </p>
      <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
        {FEATURES.map((f,i) => (
          <div key={i} className="feature-chip" style={{ display:"flex", alignItems:"center", gap:12, padding:"10px 16px", borderRadius:12, background:"rgba(255,255,255,0.05)", border:"1px solid rgba(255,255,255,0.08)", cursor:"default", transition:"all 0.22s", width:"fit-content" }}>
            <span style={{ fontSize:18 }}>{f.icon}</span>
            <span style={{ fontSize:13, color:"rgba(255,255,255,0.7)", fontFamily:"'Sora',sans-serif", fontWeight:500 }}>{f.text}</span>
          </div>
        ))}
      </div>
      <div style={{ display:"flex", alignItems:"center", gap:10, marginTop:44 }}>
        <div style={{ display:"flex" }}>
          {["#7c3aed","#ec4899","#f97316","#0ea5e9"].map((c,i) => (
            <div key={i} style={{ width:32, height:32, borderRadius:"50%", background:`linear-gradient(135deg,${c},${c}88)`, border:"2px solid rgba(255,255,255,0.2)", marginLeft: i>0?-10:0, display:"flex", alignItems:"center", justifyContent:"center", fontSize:13, fontWeight:700, color:"#fff" }}>
              {["A","B","C","D"][i]}
            </div>
          ))}
        </div>
        <span style={{ fontSize:13, color:"rgba(255,255,255,0.45)", fontFamily:"'DM Mono',monospace" }}>10,000+ students learning daily</span>
      </div>
    </div>
  );
}

// ─── MAIN AUTH PAGE ───────────────────────────────────────────────────────────
// screen: "login" | "signup" | "forgot" | "reset"
function AuthPage({ onLogin }) {
  const [screen, setScreen]     = useState("login");
  const [resetEmail, setResetEmail] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [mounted, setMounted]   = useState(false);

  useEffect(() => { setTimeout(() => setMounted(true), 50); }, []);

  const handleCodeSent = (email) => {
    setResetEmail(email);
    setScreen("reset");
  };

  const handleResetDone = () => {
    setSuccessMsg("Password reset successfully! Sign in with your new password.");
    setScreen("login");
  };

  const goTo = (s) => { setSuccessMsg(""); setScreen(s); };

  return (
    <div style={{ minHeight:"100vh", background:"linear-gradient(135deg,#0a0015 0%,#0d0030 40%,#1a0040 70%,#0a0025 100%)", display:"flex", position:"relative", overflow:"hidden", flexWrap:"wrap" }}>
      <FloatingParticles />

      {/* Mesh orbs */}
      {[
        { top:"10%", left:"5%",  size:350, color:"#7c3aed" },
        { top:"60%", right:"5%", size:300, color:"#ec4899" },
        { top:"30%", left:"55%", size:200, color:"#0ea5e9" },
      ].map((o,i) => (
        <div key={i} style={{ position:"fixed", top:o.top, left:o.left, right:o.right, width:o.size, height:o.size, borderRadius:"50%", background:`radial-gradient(circle, ${o.color}22 0%, transparent 70%)`, filter:"blur(40px)", pointerEvents:"none", zIndex:0, animation:`float${i} ${6+i*2}s ease-in-out infinite` }}/>
      ))}

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500;600;700&family=Sora:wght@400;600;700;800&display=swap');
        @keyframes authSlideUp { from { opacity:0; transform:translateY(32px) scale(0.97); } to { opacity:1; transform:translateY(0) scale(1); } }
        @keyframes authFadeIn  { from { opacity:0; } to { opacity:1; } }
        @keyframes float0 { 0%,100%{transform:translateY(0) scale(1)} 50%{transform:translateY(-30px) scale(1.05)} }
        @keyframes float1 { 0%,100%{transform:translateY(0) scale(1)} 50%{transform:translateY(25px) scale(0.95)} }
        @keyframes float2 { 0%,100%{transform:translateY(0) scale(1)} 50%{transform:translateY(-20px) scale(1.08)} }
        @keyframes spin    { to { transform:rotate(360deg); } }
        @keyframes shimmer { 0%{background-position:-200% center} 100%{background-position:200% center} }
        @keyframes logoPulse { 0%,100%{box-shadow:0 0 0 0 rgba(124,58,237,0.4)} 50%{box-shadow:0 0 0 16px rgba(124,58,237,0)} }
        .auth-input:focus { border-color: rgba(139,92,246,0.7) !important; box-shadow: 0 0 0 3px rgba(139,92,246,0.15) !important; }
        .auth-input::placeholder { color: rgba(255,255,255,0.3); }
        .feature-chip:hover { background: rgba(139,92,246,0.15) !important; transform: translateX(4px); }
        @media (max-width: 767px) {
          .auth-left-panel { display: none !important; }
          input, select, textarea { font-size: 16px !important; }
        }
        @media (max-width: 900px) and (min-width: 768px) {
          .auth-left-panel h1 { font-size: 32px !important; }
        }
      `}</style>

      {/* Left branding panel — hide on reset/forgot to give more room on small screens */}
      <LeftPanel mounted={mounted} />

      {/* Right form panel */}
      <div style={{ width:"min(490px,100%)", display:"flex", alignItems:"center", justifyContent:"center", padding:"clamp(20px,4vw,40px) clamp(16px,4vw,48px)", position:"relative", zIndex:1 }}>
        <div style={{ width:"100%", animation: mounted ? "authSlideUp 0.6s cubic-bezier(0.34,1.56,0.64,1)" : "none", opacity: mounted ? 1 : 0 }}>

          {/* Mode toggle (only on login/signup) */}
          {(screen === "login" || screen === "signup") && (
            <div style={{ display:"flex", background:"rgba(255,255,255,0.07)", borderRadius:14, padding:4, marginBottom:32 }}>
              {["login","signup"].map(s => (
                <button key={s} onClick={() => goTo(s)} style={{ flex:1, padding:"10px", borderRadius:11, border:"none", background: screen===s ? "linear-gradient(135deg,#7c3aed,#6d28d9)" : "transparent", color: screen===s ? "#fff" : "rgba(255,255,255,0.45)", fontSize:13, fontWeight:700, cursor:"pointer", fontFamily:"'Sora',sans-serif", transition:"all 0.25s", boxShadow: screen===s ? "0 4px 14px rgba(124,58,237,0.4)" : "none" }}>
                  {s === "login" ? "Sign In" : "Create Account"}
                </button>
              ))}
            </div>
          )}

          {/* Card */}
          <div style={{ background:"rgba(255,255,255,0.05)", backdropFilter:"blur(24px)", borderRadius:28, padding:"36px 36px 32px", border:"1px solid rgba(255,255,255,0.1)", boxShadow:"0 32px 80px rgba(0,0,0,0.5)" }}>

            {successMsg && <SuccessBanner message={successMsg} />}

            {screen === "login"  && <LoginScreen  onLogin={onLogin} onGoSignup={()=>goTo("signup")} onGoForgot={()=>goTo("forgot")} />}
            {screen === "signup" && <SignupScreen onLogin={onLogin} onGoLogin={()=>goTo("login")} />}
            {screen === "forgot" && <ForgotScreen onCodeSent={handleCodeSent} onGoLogin={()=>goTo("login")} />}
            {screen === "reset"  && <ResetScreen  email={resetEmail} onReset={handleResetDone} onGoLogin={()=>goTo("login")} />}

            <p style={{ textAlign:"center", fontSize:11, color:"rgba(255,255,255,0.25)", fontFamily:"'DM Mono',monospace", margin:"18px 0 0" }}>
              Your data stays on your device · No server required
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AuthPage;
