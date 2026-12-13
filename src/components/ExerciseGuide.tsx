import { memo } from 'preact/compat';
import { guideFor, patternFor, videoUrl } from '../lib/guide';
import { MUSCLES } from '../lib/muscles';
import type { Exercise } from '../types';
import { BodyMap } from './BodyMap';
import { AnimatedFigure, FigureSvg } from './Figure';

/** Hur övningen görs: animation, muskler, tips och länk till video. */
export function ExerciseGuide({ exercise }: { exercise: Exercise }) {
  const g = guideFor(exercise.id);
  return (
    <div class="guide">
      {g ? (
        <>
          <div class="guide-anim">
            <AnimatedFigure pattern={patternFor(g)} />
          </div>
          <div class="guide-muscles">
            <BodyMap primary={g.primary} secondary={g.secondary} class="guide-map" />
            <div class="guide-legend">
              <div class="small muted">Tränar mest</div>
              {g.primary.map((m) => (
                <div key={m} class="legend-row">
                  <span class="dot primary" />
                  {MUSCLES[m]}
                </div>
              ))}
              {g.secondary.length > 0 && (
                <>
                  <div class="small muted" style="margin-top:8px">
                    Hjälper till
                  </div>
                  {g.secondary.map((m) => (
                    <div key={m} class="legend-row">
                      <span class="dot secondary" />
                      {MUSCLES[m]}
                    </div>
                  ))}
                </>
              )}
            </div>
          </div>
          <div class="section-title">Så gör du</div>
          <ol class="guide-tips">
            {g.tips.map((t, i) => (
              <li key={i}>{t}</li>
            ))}
          </ol>
        </>
      ) : (
        <p class="muted">Egna övningar har ingen bild. Se en video för tekniken.</p>
      )}
      <a class="btn btn-block" href={videoUrl(exercise.name)} target="_blank" rel="noopener noreferrer">
        ▶ Se video på YouTube
      </a>
      <p class="small muted" style="margin:6px 4px 0">Videon kräver internet.</p>
    </div>
  );
}

/** Liten stillbild av rörelsen för listor. Tom ruta för egna övningar. */
export const ExerciseThumb = memo(function ExerciseThumb({ id }: { id: string }) {
  const g = guideFor(id);
  return <span class="thumb">{g && <FigureSvg pattern={patternFor(g)} p={1} thumb />}</span>;
});
