import { getSettings, putSettings } from '../db/db';
import { TopBar } from '../components/TopBar';
import { formatNumber } from '../lib/format';
import { useLive } from '../lib/hooks';
import { beep, unlockAudio } from '../lib/sound';
import type { Settings } from '../types';

const STEPS = [1, 1.25, 2.5, 5];

export function SettingsScreen() {
  const s = useLive(getSettings);
  if (!s) return <TopBar title="Inställningar" back="/mer" />;
  const set = (patch: Partial<Settings>) => void putSettings({ ...s, ...patch });

  return (
    <>
      <TopBar title="Inställningar" back="/mer" />
      <div class="content">
        <div class="section-title">Viktsteg för + och −</div>
        <div class="segmented">
          {STEPS.map((v) => (
            <button key={v} class={s.weightStep === v ? 'on' : ''} onClick={() => set({ weightStep: v })}>
              {formatNumber(v)} kg
            </button>
          ))}
        </div>

        <div class="section-title">Under passet</div>
        <div class="list">
          <div class="switch-row">
            <div>
              <div>Ljud när vilan är slut</div>
              <div class="small muted">Hörs inte om telefonen står på ljudlöst.</div>
            </div>
            <button
              class={`switch${s.sound ? ' on' : ''}`}
              role="switch"
              aria-checked={s.sound}
              aria-label="Ljud när vilan är slut"
              onClick={() => set({ sound: !s.sound })}
            />
          </div>
          <div class="switch-row">
            <div>
              <div>Håll skärmen tänd</div>
              <div class="small muted">Så att timern syns och hörs.</div>
            </div>
            <button
              class={`switch${s.keepAwake ? ' on' : ''}`}
              role="switch"
              aria-checked={s.keepAwake}
              aria-label="Håll skärmen tänd"
              onClick={() => set({ keepAwake: !s.keepAwake })}
            />
          </div>
        </div>
        <button
          class="btn btn-block"
          style="margin-top:12px"
          onClick={() => {
            unlockAudio();
            beep();
          }}
        >
          Testa ljudet
        </button>
      </div>
    </>
  );
}
