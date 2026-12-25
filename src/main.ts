import "./style.css";

const app = document.querySelector<HTMLElement>("#app");

if (app) {
  const updateOrientation = () => {
    app.dataset.orientation = window.matchMedia("(orientation: landscape)").matches
      ? "landscape"
      : "portrait";
  };

  updateOrientation();
  window.addEventListener("resize", updateOrientation, { passive: true });
  window.addEventListener("orientationchange", updateOrientation, { passive: true });
}