// src/view/components/Components.jsx
// Estilos → src/styles/components.css
import { RANK_COLORS } from "../../model/Model.js";

export const Panel = ({ children, className = "", glow = false, style = {} }) => (
  <div className={`panel ${glow ? "panel--glow" : ""} ${className}`} style={style}>
    {children}
  </div>
);

export const SectionTitle = ({ children }) => (
  <div className="section-title">◈ {children}</div>
);

export const StatBox = ({ label, value, sub, color = "var(--neon)" }) => (
  <div className="stat-box"
    onMouseEnter={e => e.currentTarget.style.borderColor = color}
    onMouseLeave={e => e.currentTarget.style.borderColor = ""}>
    <div className="stat-box__value" style={{ color }}>{value}</div>
    <div className="stat-box__label">{label}</div>
    {sub && <div className="stat-box__sub">{sub}</div>}
  </div>
);

export const RankBadge = ({ rank }) => {
  const c = RANK_COLORS[rank] || "#aaa";
  return (
    <div className="rank-badge"
      style={{ background: `${c}20`, border: `1px solid ${c}60`, color: c, textShadow: `0 0 10px ${c}80` }}>
      <span className="rank-badge__dot" style={{ background: c, boxShadow: `0 0 8px ${c}` }} />
      {rank.toUpperCase()}
    </div>
  );
};

export const NavItem = ({ icon, label, active, onClick }) => (
  <button className={`nav-btn ${active ? "nav-btn--active" : ""}`} onClick={onClick}>
    <span className="nav-btn__icon">{icon}</span>
    {label}
  </button>
);

export const FormField = ({ label, children }) => (
  <div className="form-field">
    <span className="form-field__label">{label}</span>
    {children}
  </div>
);

export const TextInput = ({ value, onChange, type = "text", placeholder = "" }) => (
  <input type={type} value={value} onChange={onChange} placeholder={placeholder} className="app-input" />
);

export const SelectInput = ({ value, onChange, options }) => (
  <select value={value} onChange={onChange} className="app-select">
    {options.map(o => <option key={o}>{o}</option>)}
  </select>
);

export const PrimaryButton = ({ children, onClick }) => (
  <button onClick={onClick} className="primary-btn">{children}</button>
);

export const ChartTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="chart-tooltip">
      <div className="chart-tooltip__label">{label}</div>
      {payload.map((p, i) => (
        <div key={i} style={{ color: p.color }}>{p.name}: <strong>{p.value}</strong></div>
      ))}
    </div>
  );
};

export const MatchRow = ({ match, compact = false }) => (
  <div className={`match-row ${compact ? "match-row--compact" : ""} ${match.isWin ? "match-row--win" : "match-row--loss"}`}>
    <div className={`match-row__result ${match.isWin ? "match-row__result--win" : "match-row__result--loss"}`}>
      {match.result}
    </div>
    <div className="match-row__info">
      {compact
        ? <span className="match-row__meta--compact">
            {match.map} · <span className="match-row__agent-name">{match.agent}</span>
          </span>
        : <>
            <div className="match-row__map">{match.map}</div>
            <div className="match-row__meta">{match.agent} · {match.duration}</div>
          </>
      }
    </div>
    <div className="match-row__kda">
      <div className={`match-row__kda-val ${compact ? "match-row__kda-val--compact" : "match-row__kda-val--full"}`}>
        {match.kills}/{match.deaths}/{match.assists}
      </div>
      {!compact && <div className="match-row__kda-ratio">K/D: {match.kd}</div>}
    </div>
    {match.mvp && <span className="match-row__mvp">MVP</span>}
    <div className="match-row__date">{match.date}</div>
  </div>
);

export const Notification = ({ notification }) => {
  if (!notification) return null;
  return (
    <div className={`notif ${notification.type === "success" ? "notif--success" : "notif--error"}`}>
      {notification.text}
    </div>
  );
};

export const ProgressBar = ({ value, max = 100, color = "var(--neon)" }) => (
  <div className="progress-bar">
    <div className="progress-bar__fill" style={{ width: `${(value / max) * 100}%`, background: color }} />
  </div>
);