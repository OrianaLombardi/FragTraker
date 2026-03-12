// src/view/components/LoadingScreen.jsx
// Estilos → src/styles/layout.css
export function LoadingScreen() {
  return (
    <div className="loading-screen">
      <div className="loading-screen__name">FRAG</div>
      <div className="loading-screen__track">
        <div className="loading-screen__bar" />
      </div>
      <div className="loading-screen__text">CARGANDO DATOS...</div>
    </div>
  );
}
