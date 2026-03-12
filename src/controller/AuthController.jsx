// ═══════════════════════════════════════════════════════════
//  src/controller/AuthController.js
//  Maneja registro, login, verificación y sesión activa.
//  Se integra en el MVC existente como controller paralelo.
// ═══════════════════════════════════════════════════════════
import { createContext, useContext, useReducer, useCallback, useEffect } from "react";
import { supabase } from "../supabase/client.js";

// ── Estado inicial ───────────────────────────────────────────
const initState = () => ({
  // "login" | "register" | "verify" | "app"
  screen: "login",

  // Datos del usuario autenticado
  user: null,
  session: null,

  // Formularios
  loginForm:    { email: "", password: "" },
  registerForm: { username: "", email: "", password: "", confirm: "" },

  // UI
  loading: false,
  error: null,
  successMsg: null,
});

// ── Reducer ──────────────────────────────────────────────────
function authReducer(state, { type, payload }) {
  switch (type) {
    case "SET_SCREEN":       return { ...state, screen: payload, error: null, successMsg: null };
    case "SET_LOADING":      return { ...state, loading: payload };
    case "SET_ERROR":        return { ...state, error: payload, loading: false };
    case "SET_SUCCESS":      return { ...state, successMsg: payload, loading: false, error: null };
    case "SET_SESSION":      return { ...state, user: payload?.user ?? null, session: payload, screen: payload ? "app" : "login", loading: false };
    case "UPDATE_LOGIN":     return { ...state, loginForm: { ...state.loginForm, ...payload } };
    case "UPDATE_REGISTER":  return { ...state, registerForm: { ...state.registerForm, ...payload } };
    case "CLEAR_MSGS":       return { ...state, error: null, successMsg: null };
    case "LOGOUT":           return { ...initState(), screen: "login" };
    default:                 return state;
  }
}

// ── Context ──────────────────────────────────────────────────
const AuthCtx = createContext(null);

export function AuthController({ children }) {
  const [state, dispatch] = useReducer(authReducer, null, initState);

  // Detectar sesión activa al montar
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      dispatch({ type: "SET_SESSION", payload: session });
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      dispatch({ type: "SET_SESSION", payload: session });
    });

    return () => subscription.unsubscribe();
  }, []);

  // ── REGISTRO ────────────────────────────────────────────────
  const register = useCallback(async () => {
    const { username, email, password, confirm } = state.registerForm;

    // Validaciones client-side
    if (!username || !email || !password || !confirm)
      return dispatch({ type: "SET_ERROR", payload: "Completá todos los campos." });
    if (username.length < 3)
      return dispatch({ type: "SET_ERROR", payload: "El nombre de usuario debe tener al menos 3 caracteres." });
    if (password.length < 6)
      return dispatch({ type: "SET_ERROR", payload: "La contraseña debe tener al menos 6 caracteres." });
    if (password !== confirm)
      return dispatch({ type: "SET_ERROR", payload: "Las contraseñas no coinciden." });

    dispatch({ type: "SET_LOADING", payload: true });

    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { username },                          // guarda el username en user_metadata
        emailRedirectTo: window.location.origin,     // URL a la que redirige el link del email
      },
    });

    if (error) return dispatch({ type: "SET_ERROR", payload: error.message });

    dispatch({ type: "SET_SCREEN", payload: "verify" });
    dispatch({ type: "SET_SUCCESS", payload: `Te enviamos un link de verificación a ${email}. Revisá tu bandeja.` });
  }, [state.registerForm]);

  // ── LOGIN ────────────────────────────────────────────────────
  const login = useCallback(async () => {
    const { email, password } = state.loginForm;

    if (!email || !password)
      return dispatch({ type: "SET_ERROR", payload: "Ingresá email y contraseña." });

    dispatch({ type: "SET_LOADING", payload: true });

    const { error } = await supabase.auth.signInWithPassword({ email, password });

    if (error) {
      const msg = error.message.includes("Email not confirmed")
        ? "Confirmá tu email antes de iniciar sesión. Revisá tu bandeja."
        : error.message.includes("Invalid login")
        ? "Email o contraseña incorrectos."
        : error.message;
      return dispatch({ type: "SET_ERROR", payload: msg });
    }
    // SET_SESSION lo dispara onAuthStateChange automáticamente
  }, [state.loginForm]);

  // ── REENVIAR EMAIL ───────────────────────────────────────────
  const resendEmail = useCallback(async () => {
    const email = state.registerForm.email || state.loginForm.email;
    if (!email) return dispatch({ type: "SET_ERROR", payload: "No encontramos el email. Volvé a registrarte." });

    dispatch({ type: "SET_LOADING", payload: true });
    const { error } = await supabase.auth.resend({ type: "signup", email });

    if (error) return dispatch({ type: "SET_ERROR", payload: error.message });
    dispatch({ type: "SET_SUCCESS", payload: "Email reenviado. Revisá tu bandeja." });
  }, [state.registerForm.email, state.loginForm.email]);

  // ── LOGOUT ───────────────────────────────────────────────────
  const logout = useCallback(async () => {
    await supabase.auth.signOut();
    dispatch({ type: "LOGOUT" });
  }, []);

  const setScreen      = useCallback(s => dispatch({ type: "SET_SCREEN",       payload: s }), []);
  const updateLogin    = useCallback(p => dispatch({ type: "UPDATE_LOGIN",     payload: p }), []);
  const updateRegister = useCallback(p => dispatch({ type: "UPDATE_REGISTER",  payload: p }), []);
  const clearMsgs      = useCallback(() => dispatch({ type: "CLEAR_MSGS" }), []);

  const value = { state, setScreen, updateLogin, updateRegister, login, register, resendEmail, logout, clearMsgs };
  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthCtx);
  if (!ctx) throw new Error("useAuth debe usarse dentro de <AuthController>");
  return ctx;
}
