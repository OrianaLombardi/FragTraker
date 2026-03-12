/*import { useEffect } from "react";

export const GAMES_LIST = ["Valorant"];
export const MAPS       = ["Ascent","Haven","Bind","Split","Lotus","Pearl","Fracture"];
export const AGENTS     = ["Jett","Sage","Omen","Phoenix","Killjoy","Reyna","Sova","Viper"];
export const RANKS      = ["Hierro","Bronce","Plata","Oro","Platino","Diamante","Ascendente","Inmortal","Radiante"];
export const RANK_COLORS = { Hierro:"#8B7355",Bronce:"#CD7F32",Plata:"#C0C0C0",Oro:"#FFD700",Platino:"#00CED1",Diamante:"#00BFFF",Ascendente:"#9B59B6",Inmortal:"#E74C3C",Radiante:"#FFD700" };

export class Player {
  constructor(d) { Object.assign(this,d); }
  get totalMatches() { return this.wins+this.losses; }
  get winRate()      { return Math.round((this.wins/this.totalMatches)*100); }
}

export class Match {
  constructor(d) { Object.assign(this,d); this.kills=+d.kills; this.deaths=+d.deaths; this.assists=+d.assists; }
  get kd()    { return (this.kills/Math.max(this.deaths,1)).toFixed(2); }
  get isWin() { return this.result==="VICTORIA"; }
}

export const PlayerRepo = {
  _d:[
    new Player({id:1,name:"NightStalker_ARG",avatar:"NS",rank:"Radiante", kd:2.41,wins:312,losses:89, hours:1840,hs:48}),
    new Player({id:2,name:"VoidReaper",      avatar:"VR",rank:"Inmortal", kd:1.98,wins:278,losses:112,hours:1420,hs:41}),
    new Player({id:3,name:"StarlightX",      avatar:"SX",rank:"Diamante", kd:1.65,wins:201,losses:134,hours:980, hs:36}),
    new Player({id:4,name:"NightBlade_2077", avatar:"NB",rank:"Platino",  kd:1.43,wins:167,losses:121,hours:720, hs:32,isUser:true}),
    new Player({id:5,name:"GhostByte",       avatar:"GB",rank:"Oro",      kd:1.12,wins:143,losses:158,hours:610, hs:28}),
  ],
  getAll()    { return [...this._d]; },
  getUser()   { return this._d.find(p=>p.isUser); },
  getRanked() { return [...this._d].sort((a,b)=>b.kd-a.kd); },
};

export const MatchRepo = {
  _nid:7,
  _d:[
    new Match({id:1,map:"Ascent",result:"VICTORIA",kills:24,deaths:11,assists:6, agent:"Jett", mvp:true, date:"Hoy 22:14",  duration:"38m"}),
    new Match({id:2,map:"Haven", result:"DERROTA", kills:18,deaths:19,assists:4, agent:"Sage", mvp:false,date:"Hoy 20:31",  duration:"42m"}),
    new Match({id:3,map:"Bind",  result:"VICTORIA",kills:31,deaths:14,assists:9, agent:"Jett", mvp:true, date:"Ayer 23:05", duration:"45m"}),
    new Match({id:4,map:"Split", result:"VICTORIA",kills:22,deaths:15,assists:7, agent:"Omen", mvp:false,date:"Ayer 21:10", duration:"40m"}),
    new Match({id:5,map:"Lotus", result:"DERROTA", kills:14,deaths:20,assists:3, agent:"Sage", mvp:false,date:"Ayer 19:00", duration:"33m"}),
    new Match({id:6,map:"Pearl", result:"VICTORIA",kills:27,deaths:12,assists:11,agent:"Jett", mvp:true, date:"Hace 2d",    duration:"44m"}),
  ],
  getAll()  { return [...this._d].reverse(); },
  add(data) {
    const m=new Match({...data,id:this._nid++,mvp:+data.kills>=25,date:"Ahora mismo",duration:`${30+Math.floor(Math.random()*15)}m`});
    this._d.push(m); return m;
  },
};

export const PerfRepo = {
  _d:[
    {day:"Lun",kd:1.2,hs:28,score:62},{day:"Mar",kd:1.5,hs:31,score:71},
    {day:"Mié",kd:1.1,hs:25,score:58},{day:"Jue",kd:1.8,hs:38,score:80},
    {day:"Vie",kd:2.1,hs:44,score:91},{day:"Sáb",kd:1.6,hs:33,score:74},
    {day:"Dom",kd:1.43,hs:32,score:69},
  ],
  getWeekly() { return [...this._d]; },
};

export const SkillRepo = {
  _d:[
    {skill:"Aim",value:72,fullMark:100},{skill:"Game Sense",value:85,fullMark:100},
    {skill:"Clutch",value:60,fullMark:100},{skill:"Support",value:55,fullMark:100},
    {skill:"Economy",value:78,fullMark:100},{skill:"Consistencia",value:68,fullMark:100},
  ],
  getAll() { return [...this._d]; },
};
*/

// ═══════════════════════════════════════════════════════════
//  src/model/Model.js  — Conectado a Supabase (datos reales)
//
//  CAMBIOS respecto a la versión anterior:
//  - Los Repositorios ahora son async y consultan Supabase
//  - Las entidades Player y Match siguen igual (clases puras)
//  - PerformanceRepository calcula los datos desde las partidas
//    reales en lugar de tenerlos hardcodeados
//  - Los datos de prueba (mock) fueron eliminados
// ═══════════════════════════════════════════════════════════

import { supabase } from "../supabase/client.js";

// ── Entidades (sin cambios) ──────────────────────────────────
export class Player {
  constructor({ id, name, avatar, rank, kd, wins, losses, hours, hs, isUser = false }) {
    this.id = id;
    this.name = name;
    this.avatar = avatar;
    this.rank = rank;
    this.kd = kd;
    this.wins = wins;
    this.losses = losses;
    this.hours = hours;
    this.hs = hs;
    this.isUser = isUser;
  }
  get totalMatches() { return this.wins + this.losses; }
  get winRate()      { return this.totalMatches === 0 ? 0 : Math.round((this.wins / this.totalMatches) * 100); }
}

export class Match {
  constructor({ id, map, result, kills, deaths, assists, agent, mvp = false, created_at, duration }) {
    this.id = id;
    this.map = map;
    this.result = result;
    this.kills = Number(kills);
    this.deaths = Number(deaths);
    this.assists = Number(assists);
    this.agent = agent;
    this.mvp = mvp;
    this.duration = duration;
    // Formatea la fecha para mostrar "Hoy", "Ayer", etc.
    this.date = formatDate(created_at);
  }
  get kd()    { return (this.kills / Math.max(this.deaths, 1)).toFixed(2); }
  get isWin() { return this.result === "VICTORIA"; }
}

// ── Constantes de dominio (sin cambios) ─────────────────────
export const GAMES   = ["Valorant"];
export const MAPS    = ["Ascent","Haven","Bind","Split","Lotus","Pearl","Fracture"];
export const AGENTS  = ["Jett","Sage","Omen","Phoenix","Killjoy","Reyna","Sova","Viper"];
export const RANKS   = ["Hierro","Bronce","Plata","Oro","Platino","Diamante","Ascendente","Inmortal","Radiante"];
export const RANK_COLORS = {
  "Hierro":"#8B7355","Bronce":"#CD7F32","Plata":"#C0C0C0","Oro":"#FFD700",
  "Platino":"#00CED1","Diamante":"#00BFFF","Ascendente":"#9B59B6",
  "Inmortal":"#E74C3C","Radiante":"#FFD700",
};

// ── Utilidad: formatear fecha ────────────────────────────────
function formatDate(isoString) {
  if (!isoString) return "—";
  const date  = new Date(isoString);
  const now   = new Date();
  const diffMs = now - date;
  const diffH  = diffMs / (1000 * 60 * 60);
  const diffD  = diffMs / (1000 * 60 * 60 * 24);

  if (diffH < 1)   return "Ahora mismo";
  if (diffH < 24)  return `Hoy ${date.getHours()}:${String(date.getMinutes()).padStart(2,"0")}`;
  if (diffD < 2)   return `Ayer ${date.getHours()}:${String(date.getMinutes()).padStart(2,"0")}`;
  if (diffD < 7)   return `Hace ${Math.floor(diffD)}d`;
  return date.toLocaleDateString("es-AR", { day:"2-digit", month:"2-digit" });
}

// ══════════════════════════════════════════════════════════════
//  MatchRepository — CRUD de partidas del usuario actual
// ══════════════════════════════════════════════════════════════
export const MatchRepository = {

  // Trae todas las partidas del usuario autenticado
  async getAll(userId) {
    const { data, error } = await supabase
      .from("matches")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (error) throw new Error(error.message);
    return data.map(row => new Match(row));
  },

  // Guarda una nueva partida
  async add(userId, matchData) {
    const { kills, deaths, assists, map, agent, result } = matchData;
    const newMatch = {
      user_id:  userId,
      map,
      result,
      kills:    Number(kills),
      deaths:   Number(deaths),
      assists:  Number(assists),
      agent,
      mvp:      Number(kills) >= 25,
      duration: `${30 + Math.floor(Math.random() * 15)}m`,
    };

    const { data, error } = await supabase
      .from("matches")
      .insert(newMatch)
      .select()
      .single();

    if (error) throw new Error(error.message);
    return new Match(data);
  },
};

// ══════════════════════════════════════════════════════════════
//  PlayerRepository — Perfil del usuario + leaderboard
// ══════════════════════════════════════════════════════════════
export const PlayerRepository = {

  // Trae el perfil del usuario actual y calcula sus stats
  // basándose en sus partidas reales
  async getCurrentUser(userId) {
    // 1. Traer perfil
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .single();

    if (profileError) throw new Error(profileError.message);

    // 2. Traer todas sus partidas para calcular stats
    const { data: matches, error: matchError } = await supabase
      .from("matches")
      .select("kills, deaths, assists, result")
      .eq("user_id", userId);

    if (matchError) throw new Error(matchError.message);

    // 3. Calcular stats derivadas
    const wins   = matches.filter(m => m.result === "VICTORIA").length;
    const losses = matches.filter(m => m.result === "DERROTA").length;
    const totalK = matches.reduce((s, m) => s + m.kills,   0);
    const totalD = matches.reduce((s, m) => s + m.deaths,  0);
    const kd     = totalD === 0 ? totalK : parseFloat((totalK / totalD).toFixed(2));

    return new Player({
      id:     userId,
      name:   profile.username,
      avatar: profile.username.slice(0, 2).toUpperCase(),
      rank:   profile.rank   ?? "Platino",
      kd,
      wins,
      losses,
      hours:  profile.hours  ?? 0,
      hs:     profile.hs_pct ?? 0,
      isUser: true,
    });
  },

  // Trae todos los perfiles para el leaderboard
  // ordenados por K/D descendente
  async getLeaderboard(currentUserId) {
    const { data: profiles, error } = await supabase
      .from("profiles")
      .select("id, username, rank, hours, hs_pct");

    if (error) throw new Error(error.message);

    // Para cada perfil calcula wins/losses/kd desde sus partidas
    const players = await Promise.all(profiles.map(async profile => {
      const { data: matches } = await supabase
        .from("matches")
        .select("kills, deaths, result")
        .eq("user_id", profile.id);

      const m      = matches ?? [];
      const wins   = m.filter(x => x.result === "VICTORIA").length;
      const losses = m.filter(x => x.result === "DERROTA").length;
      const totalK = m.reduce((s, x) => s + x.kills,  0);
      const totalD = m.reduce((s, x) => s + x.deaths, 0);
      const kd     = totalD === 0 ? totalK : parseFloat((totalK / totalD).toFixed(2));

      return new Player({
        id:     profile.id,
        name:   profile.username,
        avatar: profile.username.slice(0, 2).toUpperCase(),
        rank:   profile.rank   ?? "Platino",
        kd,
        wins,
        losses,
        hours:  profile.hours  ?? 0,
        hs:     profile.hs_pct ?? 0,
        isUser: profile.id === currentUserId,
      });
    }));

    return players.sort((a, b) => b.kd - a.kd);
  },
};

// ══════════════════════════════════════════════════════════════
//  PerformanceRepository — Rendimiento de los últimos 7 días
//  Calculado desde las partidas reales del usuario
// ══════════════════════════════════════════════════════════════
export const PerformanceRepository = {

  async getWeekly(userId) {
    const days  = ["Dom","Lun","Mar","Mié","Jue","Vie","Sáb"];
    const today = new Date();

    // Construir los últimos 7 días
    const week = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(today);
      d.setDate(today.getDate() - (6 - i));
      return {
        day:   days[d.getDay()],
        date:  d.toISOString().split("T")[0],
        kills: 0, deaths: 0, partidas: 0,
      };
    });

    // Traer partidas de los últimos 7 días
    const since = new Date(today);
    since.setDate(today.getDate() - 6);

    const { data, error } = await supabase
      .from("matches")
      .select("kills, deaths, created_at")
      .eq("user_id", userId)
      .gte("created_at", since.toISOString());

    if (error) throw new Error(error.message);

    // Acumular por día
    (data ?? []).forEach(m => {
      const matchDay = new Date(m.created_at).toISOString().split("T")[0];
      const slot     = week.find(w => w.date === matchDay);
      if (slot) {
        slot.kills   += m.kills;
        slot.deaths  += m.deaths;
        slot.partidas++;
      }
    });

    // Calcular métricas finales por día
    return week.map(w => ({
      day:   w.day,
      kd:    w.deaths === 0 ? w.kills : parseFloat((w.kills / w.deaths).toFixed(2)),
      hs:    0,   // requeriría columna hs en matches para ser exacto
      score: Math.min(100, w.kills * 3 + w.partidas * 5),
    }));
  },
};

// ══════════════════════════════════════════════════════════════
//  SkillRepository — Sin cambios (datos fijos por ahora)
//  Para hacerlo dinámico necesitaría una tabla "skills" en Supabase
// ══════════════════════════════════════════════════════════════
export const SkillRepository = {
  getAll() {
    return [
      { skill:"Aim",          value:72, fullMark:100 },
      { skill:"Game Sense",   value:85, fullMark:100 },
      { skill:"Clutch",       value:60, fullMark:100 },
      { skill:"Support",      value:55, fullMark:100 },
      { skill:"Economy",      value:78, fullMark:100 },
      { skill:"Consistencia", value:68, fullMark:100 },
    ];
  },
};