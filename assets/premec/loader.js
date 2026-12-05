/* Pantalla de carga "ascensor": cuenta pisos mientras carga la página
   y al terminar abre las puertas. Se activa con la clase .is-loading en <html>
   (la pone el script en <head>); sin JavaScript, la pantalla nunca aparece. */
(() => {
  const root = document.documentElement;
  const el = document.getElementById("loader");
  if (!el || !root.classList.contains("is-loading")) return;
  const num = document.getElementById("loaderNum");
  const bar = document.getElementById("loaderBar");
  const MIN_MS = 1100;   // tiempo mínimo visible, para que la animación se luzca
  const MAX_MS = 8000;   // si algo tarda demasiado, se abre igual
  const t0 = performance.now();
  let shown = 0, target = 0, loaded = false, done = false;

  function tick() {
    if (done) return;
    const elapsed = performance.now() - t0;
    // mientras carga avanza solo hasta ~90; al terminar la carga va a 100
    target = loaded ? 100 : Math.min(90, 90 * (1 - Math.exp(-elapsed / 900)));
    shown += (target - shown) * (loaded ? 0.18 : 0.08);
    if (loaded && 100 - shown < 0.6) shown = 100;
    num.textContent = String(Math.round(shown)).padStart(2, "0");
    bar.style.transform = `scaleX(${shown / 100})`;
    requestAnimationFrame(tick);
  }

  // El cierre va por temporizadores (no depende de requestAnimationFrame,
  // que se pausa en pestañas en segundo plano)
  function open() {
    if (done) return; done = true;
    bar.style.transform = "scaleX(1)";
    num.textContent = "PB";
    el.classList.add("opening");
    setTimeout(() => {
      root.classList.remove("is-loading");
      setTimeout(() => el.remove(), 1000);
    }, 380);
  }

  const finish = () => {
    if (loaded) return; loaded = true;
    const wait = Math.max(0, MIN_MS - (performance.now() - t0));
    setTimeout(open, wait + 450); // margen para que el contador llegue a 100
  };
  if (document.readyState === "complete") finish();
  else addEventListener("load", finish);
  setTimeout(open, MAX_MS);
  requestAnimationFrame(tick);
})();
