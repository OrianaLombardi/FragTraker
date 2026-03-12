// src/view/pages/AuthPages.jsx
// Estilos → src/styles/auth.css
import { useAuth } from "../../controller/AuthController.jsx";

const AuthBg = () => (
  <div className="auth-bg">
    <div className="auth-bg__grid" />
    <div className="auth-bg__glow-tl" />
    <div className="auth-bg__glow-br" />
    <div className="auth-bg__scan" />
  </div>
);

const AuthLogo = () => (
  <div className="auth-logo">
    <div className="auth-logo__title">FRAG</div>
    <div className="auth-logo__sub">TRACKER v2.077</div>
    <div className="auth-logo__line" />
  </div>
);

const AuthInput = ({ label, type = "text", value, onChange, placeholder, icon }) => (
  <div className="auth-field">
    <label className="auth-field__label">{label}</label>
    <div className="auth-field__wrap">
      {icon && <span className="auth-field__icon">{icon}</span>}
      <input
        type={type} value={value} onChange={onChange} placeholder={placeholder}
        className={`auth-input ${icon ? "auth-input--with-icon" : ""}`}
      />
    </div>
  </div>
);

const AuthBtn = ({ children, onClick, loading }) => (
  <button onClick={onClick} disabled={loading} className="auth-btn">
    {loading && <div className="auth-btn__bar" />}
    {loading ? "PROCESANDO..." : children}
  </button>
);

const AuthMsg = ({ error, success }) => {
  if (!error && !success) return null;
  return (
    <div className={`auth-msg ${error ? "auth-msg--error" : "auth-msg--success"}`}>
      {error || success}
    </div>
  );
};

const Divider = ({ label }) => (
  <div className="auth-divider">
    <div className="auth-divider__line" />
    <span className="auth-divider__text">{label}</span>
    <div className="auth-divider__line" />
  </div>
);

// ════════════════════════════════════════════════════════════
export function LoginPage() {
  const { state, updateLogin, login, setScreen } = useAuth();
  const { loginForm, loading, error } = state;
  return (
    <div className="auth-page">
      <AuthBg />
      <div className="auth-card">
        <AuthLogo />
        <div className="auth-screen-title">INICIAR SESIÓN</div>
        <AuthMsg error={error} />
        <AuthInput label="EMAIL" type="email" icon="✉"
          value={loginForm.email} onChange={e => updateLogin({ email: e.target.value })} placeholder="tu@email.com" />
        <AuthInput label="CONTRASEÑA" type="password" icon="🔒"
          value={loginForm.password} onChange={e => updateLogin({ password: e.target.value })} placeholder="••••••••" />
        <AuthBtn onClick={login} loading={loading}>⚡ ENTRAR AL SISTEMA</AuthBtn>
        <Divider label="¿NO TENÉS CUENTA?" />
        <button className="auth-outline-btn" onClick={() => setScreen("register")}>CREAR CUENTA</button>
        <div style={{ textAlign: "center", marginTop: 16 }}>
          <button className="auth-link-btn" onClick={() => setScreen("verify")}>
            ¿No recibiste el email de verificación?
          </button>
        </div>
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════
export function RegisterPage() {
  const { state, updateRegister, register, setScreen } = useAuth();
  const { registerForm, loading, error, successMsg } = state;

  const pwStrength = (() => {
    const p = registerForm.password; if (!p) return 0;
    let s = 0;
    if (p.length >= 6)          s++;
    if (p.length >= 10)         s++;
    if (/[A-Z]/.test(p))        s++;
    if (/[0-9]/.test(p))        s++;
    if (/[^A-Za-z0-9]/.test(p)) s++;
    return s;
  })();
  const pwColors = ["", "#ff3366", "#ff8800", "#ffd700", "#39ff14", "#00d4ff"];
  const pwLabels = ["", "MUY DÉBIL", "DÉBIL", "MEDIA", "FUERTE", "MUY FUERTE"];

  return (
    <div className="auth-page">
      <AuthBg />
      <div className="auth-card">
        <AuthLogo />
        <div className="auth-screen-title">CREAR CUENTA</div>
        <AuthMsg error={error} success={successMsg} />
        <AuthInput label="NOMBRE DE USUARIO" icon="👤"
          value={registerForm.username} onChange={e => updateRegister({ username: e.target.value })} placeholder="NightBlade_2077" />
        <AuthInput label="EMAIL" type="email" icon="✉"
          value={registerForm.email} onChange={e => updateRegister({ email: e.target.value })} placeholder="tu@email.com" />
        <AuthInput label="CONTRASEÑA" type="password" icon="🔒"
          value={registerForm.password} onChange={e => updateRegister({ password: e.target.value })} placeholder="Mínimo 6 caracteres" />

        {registerForm.password.length > 0 && (
          <div className="pw-strength">
            <div className="pw-strength__bars">
              {[1,2,3,4,5].map(i => (
                <div key={i} className="pw-strength__bar"
                  style={{ background: i <= pwStrength ? pwColors[pwStrength] : "#1e2d45" }} />
              ))}
            </div>
            <div className="pw-strength__label" style={{ color: pwColors[pwStrength] }}>
              {pwLabels[pwStrength]}
            </div>
          </div>
        )}

        <AuthInput label="CONFIRMAR CONTRASEÑA" type="password" icon="🔒"
          value={registerForm.confirm} onChange={e => updateRegister({ confirm: e.target.value })} placeholder="Repetí la contraseña" />
        <AuthBtn onClick={register} loading={loading}>🎮 REGISTRARME</AuthBtn>
        <Divider label="¿YA TENÉS CUENTA?" />
        <button className="auth-outline-btn" onClick={() => setScreen("login")}>INICIAR SESIÓN</button>
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════
export function VerifyPage() {
  const { state, resendEmail, setScreen } = useAuth();
  const { loading, error, successMsg, registerForm, loginForm } = state;
  const email = registerForm.email || loginForm.email || "tu correo";
  return (
    <div className="auth-page">
      <AuthBg />
      <div className="auth-card">
        <AuthLogo />
        <div style={{ textAlign: "center", marginBottom: 24 }}>
          <span className="verify-icon">📧</span>
          <div className="verify-title">VERIFICÁ TU CUENTA</div>
          <div className="verify-desc">Te enviamos un link de verificación a</div>
          <div className="verify-email">{email}</div>
        </div>
        <div className="verify-steps">
          {[
            { n: "01", t: "Abrí tu casilla de correo" },
            { n: "02", t: "Buscá el email de FRAG Tracker" },
            { n: "03", t: "Hacé click en el link de verificación" },
            { n: "04", t: "Volvé aquí e iniciá sesión" },
          ].map(step => (
            <div key={step.n} className="verify-step">
              <div className="verify-step__num">{step.n}</div>
              <div className="verify-step__text">{step.t}</div>
            </div>
          ))}
        </div>
        <AuthMsg error={error} success={successMsg} />
        <AuthBtn onClick={resendEmail} loading={loading}>↺ REENVIAR EMAIL</AuthBtn>
        <div style={{ textAlign: "center", marginTop: 20 }}>
          <button className="auth-link-btn auth-link-btn--lg" onClick={() => setScreen("login")}>
            ← Volver al inicio de sesión
          </button>
        </div>
      </div>
    </div>
  );
}
