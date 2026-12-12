import { useRegisterSW } from 'virtual:pwa-register/preact';

/** Visar en rad när en ny version av appen finns. Appen uppdateras först när du trycker. */
export function UpdateBanner() {
  const {
    needRefresh: [needRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisteredSW(_url, reg) {
      if (!reg) return;
      // Leta efter ny version när appen öppnas igen och en gång i timmen.
      const check = () => void reg.update().catch(() => {});
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') check();
      });
      setInterval(check, 60 * 60 * 1000);
    },
  });

  if (!needRefresh) return null;
  return (
    <div class="banner">
      <span class="msg">En ny version av appen finns.</span>
      <button class="btn btn-primary" style="min-height:40px" onClick={() => void updateServiceWorker(true)}>
        Uppdatera
      </button>
    </div>
  );
}
