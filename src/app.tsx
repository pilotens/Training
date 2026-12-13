import { useEffect } from 'preact/hooks';
import { getSettings } from './db/db';
import { RestFlash, RestPill } from './components/Rest';
import { TabBar } from './components/TabBar';
import { UpdateBanner } from './components/UpdateBanner';
import { useLive } from './lib/hooks';
import { setRestSound } from './lib/rest';
import { useRoute } from './lib/router';
import { useWakeLock } from './lib/wakelock';
import { BackupScreen } from './screens/Backup';
import { ExerciseInfoScreen } from './screens/ExerciseInfo';
import { ExerciseEditScreen } from './screens/ExerciseEdit';
import { ExerciseProgressScreen } from './screens/ExerciseProgress';
import { ExercisesScreen } from './screens/Exercises';
import { HistoryScreen } from './screens/History';
import { MoreScreen } from './screens/More';
import { ProgressScreen } from './screens/Progress';
import { RunFormScreen } from './screens/RunForm';
import { RunProgressScreen } from './screens/RunProgress';
import { SettingsScreen } from './screens/Settings';
import { TemplateEditScreen } from './screens/TemplateEdit';
import { TrainScreen } from './screens/Train';
import { WorkoutScreen } from './screens/Workout';
import { WorkoutDetailScreen } from './screens/WorkoutDetail';

function route(parts: string[]) {
  const [a, b, c] = parts;
  switch (a) {
    case undefined:
      return { tab: 'trana', view: <TrainScreen /> };
    case 'pass':
      return { tab: 'trana', view: b ? <WorkoutScreen id={b} key={b} /> : <TrainScreen />, fullscreen: true };
    case 'mall':
      return { tab: 'trana', view: <TemplateEditScreen id={b ?? 'ny'} key={b} /> };
    case 'lopning':
      return { tab: 'trana', view: <RunFormScreen id={b ?? 'ny'} key={b} /> };
    case 'historik':
      if (b === 'pass' && c) return { tab: 'historik', view: <WorkoutDetailScreen id={c} key={c} /> };
      return { tab: 'historik', view: <HistoryScreen /> };
    case 'utveckling':
      if (b === 'lopning') return { tab: 'utveckling', view: <RunProgressScreen /> };
      if (b) return { tab: 'utveckling', view: <ExerciseProgressScreen id={b} key={b} /> };
      return { tab: 'utveckling', view: <ProgressScreen /> };
    case 'mer':
      if (b === 'ovningar' && c && (c === 'ny' || parts[3] === 'redigera'))
        return { tab: 'mer', view: <ExerciseEditScreen id={c} key={c} /> };
      if (b === 'ovningar' && c) return { tab: 'mer', view: <ExerciseInfoScreen id={c} key={c} /> };
      if (b === 'ovningar') return { tab: 'mer', view: <ExercisesScreen /> };
      if (b === 'backup') return { tab: 'mer', view: <BackupScreen /> };
      if (b === 'installningar') return { tab: 'mer', view: <SettingsScreen /> };
      return { tab: 'mer', view: <MoreScreen /> };
    default:
      return { tab: 'trana', view: <TrainScreen /> };
  }
}

export function App() {
  const parts = useRoute();
  const settings = useLive(getSettings);
  const path = parts.join('/');

  // Skärmen hålls tänd så länge appen är öppen.
  useWakeLock(settings?.keepAwake ?? false);

  useEffect(() => {
    if (settings) setRestSound(settings.sound);
  }, [settings?.sound]);

  useEffect(() => {
    scrollTo(0, 0);
  }, [path]);

  const { tab, view, fullscreen } = route(parts);

  return (
    <div class={`app${fullscreen ? ' fullscreen' : ''}`}>
      <UpdateBanner busy={parts[0] === 'pass'} />
      {view}
      {!fullscreen && <TabBar active={tab} />}
      <RestPill hidden={parts[0] === 'pass'} />
      <RestFlash />
    </div>
  );
}
