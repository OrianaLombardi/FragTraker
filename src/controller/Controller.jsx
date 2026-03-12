/*import { createContext, useContext, useReducer, useCallback } from "react";

import {
  PlayerRepo,
  MatchRepo,
  PerfRepo,
  SkillRepo,
  GAMES_LIST,
} from "../model/Model.js";

const initState = () => ({
  players:     PlayerRepo.getRanked(),
  currentUser: PlayerRepo.getUser(),
  matches:     MatchRepo.getAll(),
  performance: PerfRepo.getWeekly(),
  skills:      SkillRepo.getAll(),
  activeView:  "dashboard",
  selectedGame:GAMES_LIST[0],
  submitFlash: false,
  matchForm:   {kills:"",deaths:"",assists:"",map:"Ascent",agent:"Jett",result:"VICTORIA"},
  notification:null,
});

function reducer(s, {type,payload}) {
  switch(type) {
    case "SET_VIEW":    return {...s, activeView:payload};
    case "SET_GAME":    return {...s, selectedGame:payload};
    case "UPDATE_FORM": return {...s, matchForm:{...s.matchForm,...payload}};
    case "SUBMIT": {
      const f=s.matchForm;
      if(!f.kills||!f.deaths||!f.assists)
        return {...s, notification:{text:"⚠ Completá kills, deaths y assists.",type:"error"}};
      MatchRepo.add(f);
      return {...s, matches:MatchRepo.getAll(), submitFlash:true,
        matchForm:{kills:"",deaths:"",assists:"",map:"Ascent",agent:"Jett",result:"VICTORIA"},
        notification:{text:"✔ Partida cargada correctamente.",type:"success"}};
    }
    case "CLEAR_FLASH":  return {...s, submitFlash:false};
    case "CLEAR_NOTIF":  return {...s, notification:null};
    default:             return s;
  }
}

const Ctx = createContext(null);

function AppController({children}) {
  const [state,dispatch] = useReducer(reducer,null,initState);
  const setView    = useCallback(v=>dispatch({type:"SET_VIEW",payload:v}),[]);
  const setGame    = useCallback(g=>dispatch({type:"SET_GAME",payload:g}),[]);
  const updateForm = useCallback(p=>dispatch({type:"UPDATE_FORM",payload:p}),[]);
  const submitMatch= useCallback(()=>{
    dispatch({type:"SUBMIT"});
    setTimeout(()=>dispatch({type:"CLEAR_FLASH"}),800);
    setTimeout(()=>dispatch({type:"CLEAR_NOTIF"}),3000);
  },[]);
  const queries = {
    recentMatches: state.matches.slice(0,3),
    rankProgress:  calcRankProgress(state.currentUser, state.matches),
    totalKills:    state.matches.reduce((s,m)=>s+m.kills,0),
    totalDeaths:   state.matches.reduce((s,m)=>s+m.deaths,0),
    totalAssists:  state.matches.reduce((s,m)=>s+m.assists,0),
    mvpCount:      state.matches.filter(m=>m.mvp).length,
    winStreak:5, bestStreak:12,
  };
  return <Ctx.Provider value={{state,queries,setView,setGame,updateForm,submitMatch}}>{children}</Ctx.Provider>;
}

function useApp() {
  const c=useContext(Ctx);
  if(!c) throw new Error("useApp fuera de AppController");
  return c;
}

export { AppController, useApp };*/

// ═══════════════════════════════════════════════════════════
//  src/controller/Controller.js  — Actualizado con auth
//  Cambio: AppController ahora recibe { user, onLogout }
//  y los expone en el Context para que Layout los use.
// ═══════════════════════════════════════════════════════════

// ═══════════════════════════════════════════════════════════
//  src/controller/Controller.js — Actualizado para Supabase
//
//  CAMBIOS respecto a la versión anterior:
//  - Todos los repositorios son async → se usa useEffect para cargar
//  - Se agrega estado "loading" global para mostrar spinners
//  - submitMatch ahora llama a MatchRepository.add() en Supabase
//  - El leaderboard y el rendimiento se cargan desde la DB real
// ═══════════════════════════════════════════════════════════

import { createContext, useContext, useReducer, useCallback, useEffect } from "react";
import {
  PlayerRepository,
  MatchRepository,
  PerformanceRepository,
  SkillRepository,
  GAMES,
} from "../model/Model.js";

// ── Estado inicial ───────────────────────────────────────────
const buildInitialState = () => ({
  // Datos del modelo (se llenan de forma async)
  currentUser:  null,
  players:      [],
  matches:      [],
  performance:  [],
  skills:       SkillRepository.getAll(),   // único sync

  // UI
  activeView:    "dashboard",
  selectedGame:  GAMES[0],
  submitFlash:   false,
  notification:  null,
  loadingData:   true,    // true mientras carga datos iniciales
  submitting:    false,   // true mientras guarda una partida

  // Formulario
  matchForm: { kills:"", deaths:"", assists:"", map:"Ascent", agent:"Jett", result:"VICTORIA" },
});

// ── Reducer ──────────────────────────────────────────────────
function appReducer(state, { type, payload }) {
  switch (type) {
    case "SET_VIEW":         return { ...state, activeView: payload };
    case "SET_GAME":         return { ...state, selectedGame: payload };
    case "UPDATE_FORM":      return { ...state, matchForm: { ...state.matchForm, ...payload } };
    case "SET_LOADING_DATA": return { ...state, loadingData: payload };
    case "SET_SUBMITTING":   return { ...state, submitting: payload };
    case "SET_NOTIFICATION": return { ...state, notification: payload };
    case "CLEAR_FLASH":      return { ...state, submitFlash: false };
    case "CLEAR_NOTIF":      return { ...state, notification: null };

    // Carga inicial de todos los datos
    case "LOAD_DATA":
      return {
        ...state,
        currentUser: payload.currentUser,
        players:     payload.players,
        matches:     payload.matches,
        performance: payload.performance,
        loadingData: false,
      };

    // Agrega una partida nueva al estado local (optimistic update)
    case "ADD_MATCH":
      return {
        ...state,
        matches:    [payload, ...state.matches],
        submitFlash: true,
        submitting:  false,
        matchForm:  { kills:"", deaths:"", assists:"", map:"Ascent", agent:"Jett", result:"VICTORIA" },
        notification: { text:"✔ Partida cargada correctamente.", type:"success" },
      };

    case "SUBMIT_ERROR":
      return {
        ...state,
        submitting:   false,
        notification: { text: payload, type:"error" },
      };

    default:
      return state;
  }
}

// ── Context ──────────────────────────────────────────────────
const AppCtx = createContext(null);

export function AppController({ children, user, onLogout }) {
  const [state, dispatch] = useReducer(appReducer, null, buildInitialState);

  // ── Carga inicial de datos desde Supabase ────────────────
  useEffect(() => {
    if (!user?.id) return;

    async function loadAll() {
      dispatch({ type:"SET_LOADING_DATA", payload: true });
      try {
        const [currentUser, players, matches, performance] = await Promise.all([
          PlayerRepository.getCurrentUser(user.id),
          PlayerRepository.getLeaderboard(user.id),
          MatchRepository.getAll(user.id),
          PerformanceRepository.getWeekly(user.id),
        ]);
        dispatch({ type:"LOAD_DATA", payload: { currentUser, players, matches, performance } });
      } catch (err) {
        dispatch({ type:"SET_NOTIFICATION", payload: { text:`Error cargando datos: ${err.message}`, type:"error" } });
        dispatch({ type:"SET_LOADING_DATA", payload: false });
      }
    }

    loadAll();
  }, [user?.id]);

  // ── Comandos ─────────────────────────────────────────────
  const setView    = useCallback(v => dispatch({ type:"SET_VIEW",    payload: v }), []);
  const setGame    = useCallback(g => dispatch({ type:"SET_GAME",    payload: g }), []);
  const updateForm = useCallback(p => dispatch({ type:"UPDATE_FORM", payload: p }), []);

  const submitMatch = useCallback(async () => {
    const { kills, deaths, assists } = state.matchForm;

    if (!kills || !deaths || !assists)
      return dispatch({ type:"SET_NOTIFICATION", payload:{ text:"⚠ Completá kills, deaths y assists.", type:"error" } });

    dispatch({ type:"SET_SUBMITTING", payload: true });

    try {
      const newMatch = await MatchRepository.add(user.id, state.matchForm);
      dispatch({ type:"ADD_MATCH", payload: newMatch });
      setTimeout(() => dispatch({ type:"CLEAR_FLASH" }), 800);
      setTimeout(() => dispatch({ type:"CLEAR_NOTIF" }), 3000);
    } catch (err) {
      dispatch({ type:"SUBMIT_ERROR", payload: `Error al guardar: ${err.message}` });
      setTimeout(() => dispatch({ type:"CLEAR_NOTIF" }), 3000);
    }
  }, [state.matchForm, user?.id]);

  // ── Queries derivadas ────────────────────────────────────
  const queries = {
    recentMatches: state.matches.slice(0, 3),
    rankProgress:  calcRankProgress(state.currentUser, state.matches),
    totalKills:    state.matches.reduce((s, m) => s + m.kills,   0),
    totalDeaths:   state.matches.reduce((s, m) => s + m.deaths,  0),
    totalAssists:  state.matches.reduce((s, m) => s + m.assists, 0),
    mvpCount:      state.matches.filter(m => m.mvp).length,
    winStreak:     calcWinStreak(state.matches),
    bestStreak:    calcBestStreak(state.matches),
  };

  const value = { state, queries, setView, setGame, updateForm, submitMatch, user, onLogout };
  return <AppCtx.Provider value={value}>{children}</AppCtx.Provider>;
}

export function useApp() {
  const ctx = useContext(AppCtx);
  if (!ctx) throw new Error("useApp debe usarse dentro de <AppController>");
  return ctx;
}

// ── Helpers para calcular rachas ────────────────────────────
function calcWinStreak(matches) {
  let streak = 0;
  for (const m of matches) {
    if (m.isWin) streak++;
    else break;
  }
  return streak;
}

function calcBestStreak(matches) {
  let best = 0, current = 0;
  for (const m of [...matches].reverse()) {
    if (m.isWin) { current++; best = Math.max(best, current); }
    else current = 0;
  }
  return best;
}
// ── Calcula el progreso de rango basado en partidas reales ──
// Lógica: usa el win rate de las últimas 20 partidas.
// 0 partidas → 0%. Win rate del 100% → ~99%. Escala lineal.
function calcRankProgress(currentUser, matches) {
  if (!matches || matches.length === 0) return 0;

  const recent = matches.slice(0, 20); // últimas 20 partidas
  const wins   = recent.filter(m => m.isWin).length;
  const wr     = wins / recent.length; // 0.0 – 1.0

  // Escalamos a 0-99 para que nunca muestre 100% (eso sería subir de rango)
  return Math.min(99, Math.round(wr * 100));
}