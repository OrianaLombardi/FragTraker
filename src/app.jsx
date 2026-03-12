// src/app.jsx  —  Punto de entrada con Auth integrado
// Estilos cargados en main.jsx via imports CSS
import { AuthController, useAuth } from "./controller/AuthController.jsx";
import { AppController }           from "./controller/Controller.jsx";
import Layout                      from "./view/layout/Layout.jsx";
import { LoginPage, RegisterPage, VerifyPage } from "./view/pages/AuthPages.jsx";

function AuthRouter() {
  const { state, logout } = useAuth();
  const { screen, user } = state;
  if (screen === "register") return <RegisterPage />;
  if (screen === "verify")   return <VerifyPage />;
  if (screen === "app" && user) {
    return (
      <AppController user={user} onLogout={logout}>
        <Layout />
      </AppController>
    );
  }
  return <LoginPage />;
}

export default function App() {
  return (
    <AuthController>
      <AuthRouter />
    </AuthController>
  );
}
