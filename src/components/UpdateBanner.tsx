import { useEffect } from 'preact/hooks';
import { useRegisterSW } from 'virtual:pwa-register/preact';

/**
 * Ny version av appen: uppdateras automatiskt när du inte är mitt i ett pass.
 * Under ett pass visas i stället en rad med knappen Uppdatera, så att inget avbryts.
 */
export function UpdateBanner({ busy }: { busy: boolean }) {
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

  useEffect(() => {
    if (needRefresh && !busy) void updateServiceWorker(true);
  }, [needRefresh, busy]);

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
