// src/view/layout/Layout.jsx
// Estilos → src/styles/layout.css
import { useApp } from "../../controller/Controller.jsx";
import { GAMES }  from "../../model/Model.js";
import { Notification, NavItem } from "../components/Components.jsx";
import { LoadingScreen }         from "../components/LoadingScreen.jsx";
import { DashboardPage, MatchesPage, StatsPage, LeaderboardPage } from "../pages/Pages.jsx";

const NAV = [
  { id: "dashboard",   icon: "⬡", label: "Dashboard" },
  { id: "matches",     icon: "⚔", label: "Partidas" },
  { id: "stats",       icon: "◈", label: "Estadísticas" },
  { id: "leaderboard", icon: "⬆", label: "Ranking" },
];
const PAGES = {
  dashboard:   <DashboardPage />,
  matches:     <MatchesPage />,
  stats:       <StatsPage />,
  leaderboard: <LeaderboardPage />,
};

export default function Layout() {
  const { state, setView, setGame, user, onLogout } = useApp();
  const { activeView, selectedGame, submitFlash, notification, loadingData, currentUser } = state;

  if (loadingData || !currentUser) return <LoadingScreen />;

  const username = user?.user_metadata?.username || user?.email?.split("@")[0] || "PLAYER";

  return (
    <>
      {/* Scanline */}
      <div className="scanline-wrap"><div className="scanline-line" /></div>

      {submitFlash && <div className="submit-flash" />}
      <Notification notification={notification} />

      <div className="app-layout">
        {/* ── Sidebar ── */}
        <aside className="sidebar">
          <div className="sidebar__logo">
            <div className="sidebar__logo-name">FRAG</div>
            <div className="sidebar__logo-sub">TRACKER v2.077</div>
            <div className="sidebar__logo-line" />
          </div>

          <div>
            <div className="sidebar__game-label">JUEGO ACTIVO</div>
            {GAMES.map(g => (
              <button key={g} onClick={() => setGame(g)} className={`game-btn ${selectedGame === g ? "game-btn--active" : ""}`}>
                {selectedGame === g ? "▶ " : "  "}{g}
              </button>
            ))}
          </div>

          <div className="sidebar__divider" />

          {NAV.map(n => (
            <NavItem key={n.id} {...n} active={activeView === n.id} onClick={() => setView(n.id)} />
          ))}

          <div className="sidebar__bottom">
            <div className="sidebar__divider" />
            <div className="sidebar__user-card">
              <div className="sidebar__username">{username.toUpperCase()}</div>
              <div className="sidebar__email">{user?.email}</div>
            </div>
            <button className="logout-btn" onClick={onLogout}>⏻ CERRAR SESIÓN</button>
            <div className="sidebar__status">
              <div className="sidebar__status-dot">● SERVIDOR ONLINE</div>
              <div>LATENCIA: 14ms</div>
            </div>
          </div>
        </aside>

        {/* ── Main ── */}
        <main className="main-content">
          <div className="main-header">
            <div>
              <div className="main-header__title">{NAV.find(n => n.id === activeView)?.label.toUpperCase()}</div>
              <div className="main-header__sub">{selectedGame.toUpperCase()} · TEMPORADA 2077</div>
            </div>
            <div className="main-header__user">
              <div className="main-header__user-name">{username.toUpperCase()}</div>
              <div>Última sync: hace 2 min</div>
            </div>
          </div>
          <div key={activeView} className="page-view">
            {PAGES[activeView]}
          </div>
        </main>
      </div>
    </>
  );
}
