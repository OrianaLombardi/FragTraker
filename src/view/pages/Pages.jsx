// src/view/pages/Pages.jsx
// Estilos → src/styles/pages.css  +  src/styles/components.css
import {
  LineChart, Line, BarChart, Bar, RadarChart, Radar,
  PolarGrid, PolarAngleAxis, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from "recharts";
import { useApp } from "../../controller/Controller.jsx";
import { RANKS, MAPS, AGENTS } from "../../model/Model.js";
import {
  Panel, SectionTitle, StatBox, RankBadge,
  MatchRow, PrimaryButton, FormField, TextInput, SelectInput, ChartTooltip,
} from "../components/Components.jsx";

// ════════════════════════════════════════════════════════════
export function DashboardPage() {
  const { state, queries } = useApp();
  const { currentUser, performance } = state;
  const { recentMatches, rankProgress, winStreak, bestStreak } = queries;
  const nextRank = RANKS[RANKS.indexOf(currentUser.rank) + 1];

  return (
    <div className="page">
      <Panel glow>
        <div className="profile-card">
          <div className="profile-avatar">{currentUser.avatar}</div>
          <div className="profile-info">
            <div className="profile-name">{currentUser.name}</div>
            <div className="profile-badges">
              <RankBadge rank={currentUser.rank} />
              <span className="profile-online">● EN LÍNEA</span>
            </div>
            <div className="profile-rank-progress">
              <div className="profile-rank-header">
                <span className="profile-rank-label">PROGRESO A {nextRank?.toUpperCase() ?? "MAX"}</span>
                <span className="profile-rank-pct">{rankProgress}%</span>
              </div>
              <div className="profile-rank-track">
                <div className="profile-rank-fill" style={{ width: `${rankProgress}%` }} />
              </div>
            </div>
          </div>
          <div className="profile-stats-grid">
            <StatBox label="K/D Ratio" value={currentUser.kd}            color="var(--neon)"  />
            <StatBox label="Win Rate"  value={`${currentUser.winRate}%`} color="var(--neon3)" />
            <StatBox label="HS%"       value={`${currentUser.hs}%`}      color="var(--gold)"  />
            <StatBox label="Horas"     value={currentUser.hours}          color="var(--neon2)" />
          </div>
        </div>
      </Panel>

      <div className="stat-grid-4">
        <StatBox label="Partidas"  value={currentUser.totalMatches}                          color="var(--neon)"  />
        <StatBox label="Victorias" value={currentUser.wins}  sub={`${currentUser.winRate}% WR`} color="var(--win)"   />
        <StatBox label="Derrotas"  value={currentUser.losses}                                color="var(--loss)"  />
        <StatBox label="Racha"     value={`${winStreak}W`}   sub={`mejor: ${bestStreak}W`}   color="var(--gold)"  />
      </div>

      <Panel>
        <SectionTitle>Rendimiento Semanal</SectionTitle>
        <ResponsiveContainer width="100%" height={200}>
          <LineChart data={performance}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e2d45" />
            <XAxis dataKey="day" stroke="var(--text2)" tick={{ fontFamily: "var(--fc)", fontSize: 11 }} />
            <YAxis stroke="var(--text2)" tick={{ fontFamily: "var(--fc)", fontSize: 11 }} />
            <Tooltip content={<ChartTooltip />} />
            <Legend wrapperStyle={{ fontFamily: "var(--fm)", fontSize: 12 }} />
            <Line type="monotone" dataKey="kd" name="K/D" stroke="var(--neon)" strokeWidth={2} dot={{ fill: "var(--neon)", r: 4 }} />
            <Line type="monotone" dataKey="hs" name="HS%" stroke="var(--gold)" strokeWidth={2} dot={{ fill: "var(--gold)", r: 4 }} />
          </LineChart>
        </ResponsiveContainer>
      </Panel>

      <Panel>
        <SectionTitle>Últimas Partidas</SectionTitle>
        <div className="match-list">
          {recentMatches.map(m => <MatchRow key={m.id} match={m} compact />)}
        </div>
      </Panel>
    </div>
  );
}

// ════════════════════════════════════════════════════════════
export function MatchesPage() {
  const { state, updateForm, submitMatch } = useApp();
  const { matches, matchForm } = state;
  return (
    <div className="page">
      <Panel glow>
        <SectionTitle>Cargar Nueva Partida</SectionTitle>
        <div className="match-form-grid">
          <FormField label="KILLS">  <TextInput type="number" value={matchForm.kills}   onChange={e => updateForm({ kills:   e.target.value })} placeholder="0" /></FormField>
          <FormField label="DEATHS"> <TextInput type="number" value={matchForm.deaths}  onChange={e => updateForm({ deaths:  e.target.value })} placeholder="0" /></FormField>
          <FormField label="ASSISTS"><TextInput type="number" value={matchForm.assists}  onChange={e => updateForm({ assists: e.target.value })} placeholder="0" /></FormField>
          <FormField label="MAPA">   <SelectInput value={matchForm.map}    onChange={e => updateForm({ map:    e.target.value })} options={MAPS}   /></FormField>
          <FormField label="AGENTE"> <SelectInput value={matchForm.agent}   onChange={e => updateForm({ agent:  e.target.value })} options={AGENTS} /></FormField>
          <FormField label="RESULTADO"><SelectInput value={matchForm.result} onChange={e => updateForm({ result: e.target.value })} options={["VICTORIA", "DERROTA"]} /></FormField>
        </div>
        <div className="match-form-footer">
          <PrimaryButton onClick={submitMatch}>⚡ SUBIR PARTIDA</PrimaryButton>
        </div>
      </Panel>
      <Panel>
        <SectionTitle>Historial Completo ({matches.length} partidas)</SectionTitle>
        <div className="match-list">
          {matches.map(m => <MatchRow key={m.id} match={m} />)}
        </div>
      </Panel>
    </div>
  );
}

// ════════════════════════════════════════════════════════════
export function StatsPage() {
  const { state, queries } = useApp();
  const { performance, skills, currentUser } = state;
  const { totalKills, totalDeaths, totalAssists, mvpCount } = queries;
  return (
    <div className="page">
      <div className="stat-grid-2">
        <Panel>
          <SectionTitle>Radar de Habilidades</SectionTitle>
          <ResponsiveContainer width="100%" height={280}>
            <RadarChart data={skills}>
              <PolarGrid stroke="#1e2d45" />
              <PolarAngleAxis dataKey="skill" tick={{ fontFamily: "var(--fc)", fontSize: 11, fill: "var(--text2)" }} />
              <Radar name="Stats" dataKey="value" stroke="var(--neon)" fill="var(--neon)" fillOpacity={0.15} strokeWidth={2} />
            </RadarChart>
          </ResponsiveContainer>
        </Panel>
        <Panel>
          <SectionTitle>Score por Sesión</SectionTitle>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={performance}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e2d45" />
              <XAxis dataKey="day" stroke="var(--text2)" tick={{ fontFamily: "var(--fc)", fontSize: 11 }} />
              <YAxis stroke="var(--text2)" tick={{ fontFamily: "var(--fc)", fontSize: 11 }} />
              <Tooltip content={<ChartTooltip />} />
              <Bar dataKey="score" name="Score" fill="var(--neon2)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Panel>
      </div>

      <Panel>
        <SectionTitle>Estadísticas Avanzadas</SectionTitle>
        <div className="stat-grid-3">
          <StatBox label="Kills Totales"  value={totalKills}                  color="var(--neon)"  />
          <StatBox label="Deaths Totales" value={totalDeaths}                 color="var(--loss)"  />
          <StatBox label="Assists"        value={totalAssists}                color="var(--neon2)" />
          <StatBox label="Partidas MVP"   value={mvpCount}                    color="var(--gold)"  />
          <StatBox label="Win Rate"       value={`${currentUser.winRate}%`}   color="var(--win)"   />
          <StatBox label="Horas Jugadas"  value={currentUser.hours}           color="var(--text)"  />
        </div>
      </Panel>

      <Panel>
        <SectionTitle>Tendencia K/D — 7 Días</SectionTitle>
        <ResponsiveContainer width="100%" height={180}>
          <LineChart data={performance}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e2d45" />
            <XAxis dataKey="day" stroke="var(--text2)" tick={{ fontFamily: "var(--fc)", fontSize: 11 }} />
            <YAxis stroke="var(--text2)" tick={{ fontFamily: "var(--fc)", fontSize: 11 }} />
            <Tooltip content={<ChartTooltip />} />
            <Line type="monotone" dataKey="kd" name="K/D" stroke="var(--neon3)" strokeWidth={2} dot={{ fill: "var(--neon3)", r: 4 }} />
          </LineChart>
        </ResponsiveContainer>
      </Panel>
    </div>
  );
}

// ════════════════════════════════════════════════════════════
export function LeaderboardPage() {
  const { state } = useApp();
  const { players } = state;
  const kdData = players.map(p => ({ name: p.name.length > 10 ? p.name.slice(0, 10) + "…" : p.name, kd: p.kd }));

  const rankClass = i => i === 0 ? "lb-rank--gold" : i === 1 ? "lb-rank--silver" : i === 2 ? "lb-rank--bronze" : "lb-rank--default";
  const medal     = i => i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : null;

  return (
    <div className="page">
      <Panel glow>
        <SectionTitle>Tabla de Clasificación Global</SectionTitle>
        <div className="match-list">
          {players.map((p, i) => (
            <div key={p.id} className={`lb-row ${p.isUser ? "lb-row--user" : "lb-row--other"}`}>
              <div className={`lb-rank ${rankClass(i)}`}>{medal(i) ?? `#${i + 1}`}</div>
              <div className={`lb-avatar ${p.isUser ? "lb-avatar--user" : "lb-avatar--other"}`}>{p.avatar}</div>
              <div className="lb-info">
                <div className={`lb-name ${p.isUser ? "lb-name--user" : "lb-name--other"}`}>
                  {p.name}
                  {p.isUser && <span className="lb-you-badge">TÚ</span>}
                </div>
                <RankBadge rank={p.rank} />
              </div>
              <div className="lb-stats">
                {[{ l: "K/D", v: p.kd, c: "var(--neon)" }, { l: "WR%", v: `${p.winRate}%`, c: "var(--win)" }, { l: "HS%", v: `${p.hs}%`, c: "var(--gold)" }].map(s => (
                  <div key={s.l}>
                    <div className="lb-stat-val" style={{ color: s.c }}>{s.v}</div>
                    <div className="lb-stat-label">{s.l}</div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </Panel>

      <Panel>
        <SectionTitle>Comparación K/D — Todos los Jugadores</SectionTitle>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={kdData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e2d45" />
            <XAxis dataKey="name" stroke="var(--text2)" tick={{ fontFamily: "var(--fc)", fontSize: 10 }} />
            <YAxis stroke="var(--text2)" tick={{ fontFamily: "var(--fc)", fontSize: 11 }} />
            <Tooltip content={<ChartTooltip />} />
            <Bar dataKey="kd" name="K/D" fill="var(--neon)" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </Panel>
    </div>
  );
}
