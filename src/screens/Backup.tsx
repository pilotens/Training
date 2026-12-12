import { useRef } from 'preact/hooks';
import { getMeta, putMeta, readAll, replaceAll } from '../db/db';
import { TopBar } from '../components/TopBar';
import { backupFileName, makeBackup, parseBackup } from '../lib/backup';
import { formatDateLong, formatDateShort } from '../lib/format';
import { useLive } from '../lib/hooks';

export function BackupScreen() {
  // Datan läses in i förväg så att delningsmenyn kan öppnas direkt vid trycket (krav i iOS).
  const data = useLive(readAll);
  const lastExport = useLive(() => getMeta<number>('lastExportAt'));
  const fileInput = useRef<HTMLInputElement>(null);

  const exportData = async () => {
    if (!data) return;
    const now = Date.now();
    const json = JSON.stringify(makeBackup(data, now), null, 1);
    const name = backupFileName(now);
    const file = new File([json], name, { type: 'application/json' });
    try {
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file] });
      } else {
        const url = URL.createObjectURL(file);
        const a = document.createElement('a');
        a.href = url;
        a.download = name;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 10000);
      }
      await putMeta('lastExportAt', now);
    } catch (err) {
      if ((err as Error)?.name !== 'AbortError') alert('Exporten misslyckades. Försök igen.');
    }
  };

  const importFile = async (file: File | undefined) => {
    if (!file) return;
    const res = parseBackup(await file.text());
    if (!res.ok) {
      alert(res.error);
      return;
    }
    const d = res.data;
    const finished = d.workouts.filter((w) => w.finishedAt !== null).length;
    const msg =
      `Backupen${res.exportedAt ? ` från ${formatDateShort(res.exportedAt)}` : ''} innehåller ` +
      `${finished} pass, ${d.runs.length} löprundor, ${d.templates.length} mallar och ${d.exercises.length} övningar.\n\n` +
      'All data som finns i appen nu ersätts. Vill du fortsätta?';
    if (!confirm(msg)) return;
    try {
      await replaceAll(d);
      alert('Klart! Datan är återställd.');
    } catch {
      alert('Importen misslyckades. Inget ändrades.');
    }
  };

  const counts = data && {
    workouts: data.workouts.filter((w) => w.finishedAt !== null).length,
    runs: data.runs.length,
  };

  return (
    <>
      <TopBar title="Backup" back="/mer" />
      <div class="content">
        <div class="card" style="margin-bottom:16px">
          <p style="margin-top:0">
            All data finns bara på den här telefonen. Exportera en backup då och då och spara filen i
            iCloud Drive via <b>Spara i Filer</b>.
          </p>
          <p class="muted small" style="margin-bottom:0">
            {lastExport ? `Senaste backup: ${formatDateLong(lastExport)}.` : 'Du har inte gjort någon backup än.'}
            {counts && ` Just nu: ${counts.workouts} pass och ${counts.runs} löprundor.`}
          </p>
        </div>

        <button class="btn btn-primary btn-block btn-big" disabled={!data} onClick={() => void exportData()}>
          Exportera backup
        </button>

        <div class="section-title">Återställ</div>
        <div class="card">
          <p class="muted small" style="margin-top:0">
            Använd när du har bytt telefon eller vill återställa. Importen ersätter all data i appen, så
            exportera först om du är osäker.
          </p>
          <button class="btn btn-block" onClick={() => fileInput.current?.click()}>
            Importera backup…
          </button>
          <input
            ref={fileInput}
            type="file"
            hidden
            onChange={(e) => {
              const input = e.currentTarget;
              void importFile(input.files?.[0]).finally(() => (input.value = ''));
            }}
          />
        </div>
      </div>
    </>
  );
}
