import { AnalysisResult } from "@/utils/analyzeIngredients";
import { BENEFIT_META } from "@/data/ingredients";
import { useProfiles } from "@/store/useProfiles";
import { profileVerdict } from "@/utils/profileVerdict";
import { cn } from "@/lib/utils";
import { AlertTriangle } from "lucide-react";

/** Below this share of assessed ingredients the score is only indicative. */
const MIN_COVERAGE = 0.7;

interface Props {
  result: AnalysisResult;
}

export default function SummaryCard({ result }: Props) {
  const { score, level, findings, ownAllergens, ingredients, recognised, assessed, benefits } = result;
  const activeProfileIds = useProfiles((s) => s.activeProfileIds);

  const verdicts = activeProfileIds
    .map((id) => profileVerdict(id, result))
    .filter((v) => v !== undefined);
  const lowCoverage = assessed / ingredients.length < MIN_COVERAGE;

  const tone =
    level === "good"
      ? "from-primary to-accent text-primary-foreground"
      : level === "ok"
      ? "from-warning to-warning text-warning-foreground"
      : "from-destructive to-destructive text-destructive-foreground";

  const label = level === "good" ? "Hyvä" : level === "ok" ? "Kohtuullinen" : "Varottava";

  const ownNames = Array.from(new Set(ownAllergens.map((i) => i.match?.name ?? i.raw)));

  return (
    <div className="space-y-3">
      {ownNames.length > 0 && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-2xl border-2 border-destructive bg-destructive/10 p-4"
        >
          <AlertTriangle className="w-6 h-6 shrink-0 text-destructive" aria-hidden />
          <div className="min-w-0">
            <p className="font-semibold">Sisältää oman allergeenisi</p>
            <p className="text-sm break-words">{ownNames.join(", ")}</p>
          </div>
        </div>
      )}

      <div className={cn("rounded-3xl p-6 shadow-soft bg-gradient-to-br", tone)}>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm opacity-90">Pisteet</p>
            <p className="text-5xl font-bold tracking-tight">{score}</p>
            <p className="text-sm font-medium mt-1">{label}</p>
          </div>
          <div className="text-right text-sm space-y-1 opacity-95">
            <p>{recognised}/{ingredients.length} tunnistettu</p>
            <p>{assessed}/{ingredients.length} arvioitu</p>
            <p>{findings.length} huomiota</p>
          </div>
        </div>
      </div>

      {lowCoverage && (
        <p className="rounded-xl border border-warning/40 bg-warning/10 px-4 py-3 text-sm">
          Vain {assessed}/{ingredients.length} ainesosaa on arvioitu, joten pisteet ovat suuntaa
          antavia.
        </p>
      )}

      {verdicts.length > 0 && (
        <div className="glass-card p-4 space-y-1.5">
          {verdicts.map(({ id, icon, text }) => (
            <p key={id} className="text-sm font-medium flex items-center gap-2">
              <span className="text-base leading-none" aria-hidden>{icon}</span>
              {text}
            </p>
          ))}
        </div>
      )}

      {benefits.length > 0 && (
        <div className="glass-card p-4 space-y-2">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
            Tuotteen edut
          </p>
          <div className="flex flex-wrap gap-2">
            {benefits.map(({ benefit, sources }) => {
              const meta = BENEFIT_META[benefit];
              const sourceNames = sources
                .map((s) => s.match?.name)
                .filter(Boolean)
                .join(", ");
              return (
                <span
                  key={benefit}
                  title={sourceNames}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary-light/60 border border-primary/30 text-primary-dark text-xs font-medium"
                >
                  <span className="text-base leading-none">{meta.emoji}</span>
                  {meta.label}
                  <span className="opacity-70">· {sources.length}</span>
                </span>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
