import { useEffect, useState } from 'preact/hooks';
import { getExercises, getMeta } from '../db/db';
import { TopBar } from '../components/TopBar';
import { formatDateShort } from '../lib/format';
import { useLive } from '../lib/hooks';

function isStandalone(): boolean {
  return (
    matchMedia('(display-mode: standalone)').matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

export function MoreScreen() {
  const exercises = useLive(getExercises);
  const lastExport = useLive(() => getMeta<number>('lastExportAt'));
  const [persisted, setPersisted] = useState<boolean | null>(null);

  useEffect(() => {
    void navigator.storage?.persisted?.().then(setPersisted);
  }, []);

  return (
    <>
      <TopBar title="Mer" />
      <div class="content">
        {!isStandalone() && (
          <div class="card" style="margin-bottom:16px;border:1px solid var(--gold)">
            <b>Installera appen.</b>{' '}
            <span class="muted">
              Tryck på Dela-knappen i Safari och välj <b>Lägg till på hemskärmen</b>. Öppna sedan alltid appen via
              ikonen – hemskärmsappen har sin egen lagring, skild från Safari.
            </span>
          </div>
        )}

        <div class="list">
          <a class="list-item" href="#/mer/ovningar">
            <div class="main">
              <div class="title">Övningar</div>
              <div class="sub">{exercises ? `${exercises.filter((e) => !e.archived).length} st · lägg till egna` : ''}</div>
            </div>
            <span class="chev">›</span>
          </a>
          <a class="list-item" href="#/mer/backup">
            <div class="main">
              <div class="title">Backup</div>
              <div class="sub">
                {lastExport ? `Senaste: ${formatDateShort(lastExport)}` : 'Ingen backup gjord än'} · export och import
              </div>
            </div>
            <span class="chev">›</span>
          </a>
          <a class="list-item" href="#/mer/installningar">
            <div class="main">
              <div class="title">Inställningar</div>
              <div class="sub">Viktsteg, ljud, skärm</div>
            </div>
            <span class="chev">›</span>
          </a>
        </div>

        <p class="small muted" style="margin:20px 4px 0">
          {persisted === true && 'Lagringen är skyddad mot automatisk rensning. '}
          {persisted === false && 'iOS kan rensa lagringen om telefonen får ont om utrymme – gör backup regelbundet. '}
          Version {__APP_VERSION__} ({__BUILD_DATE__}).
        </p>
      </div>
    </>
  );
}
