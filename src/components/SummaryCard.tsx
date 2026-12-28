import { AnalysisResult } from "@/utils/analyzeIngredients";
import { BENEFIT_META } from "@/data/ingredients";
import { useProfiles } from "@/store/useProfiles";
import { cn } from "@/lib/utils";

// ---------------------------------------------------------------------------
// Profile-aware interpretation
// Each preset profile maps score levels to a user-friendly Finnish verdict.
// Custom / no profile → no verdict shown (user hasn't expressed a concern).
// ---------------------------------------------------------------------------
type ScoreLevel = "good" | "ok" | "bad";

const PROFILE_VERDICTS: Record<string, Record<ScoreLevel, { icon: string; text: string }>> = {
  sensitive: {
    good: { icon: "✅", text: "Sopii herkälle iholle" },
    ok:   { icon: "⚠️", text: "Muutamia huomioitavia ainesosia herkälle iholle" },
    bad:  { icon: "❌", text: "Sisältää herkälle iholle sopimatonta ainesosia" },
  },
  pregnancy: {
    good: { icon: "✅", text: "Näyttää raskauden aikana turvalliselta" },
    ok:   { icon: "⚠️", text: "Tarkista huomioitavat ainesosat raskauden aikana" },
    bad:  { icon: "❌", text: "Sisältää raskauden aikana vältettäviä ainesosia" },
  },
  vegan: {
    good: { icon: "✅", text: "Ei havaittavia eläinperäisiä ainesosia" },
    ok:   { icon: "⚠️", text: "Saattaa sisältää eläinperäisiä ainesosia" },
    bad:  { icon: "❌", text: "Sisältää eläinperäisiä ainesosia" },
  },
  acne: {
    good: { icon: "✅", text: "Ei komedogeenisiä ainesosia havaittu" },
    ok:   { icon: "⚠️", text: "Muutamia aknea mahdollisesti ärsyttäviä ainesosia" },
    bad:  { icon: "❌", text: "Sisältää aknea ärsyttäviä ainesosia" },
  },
};

interface Props {
  result: AnalysisResult;
}

export default function SummaryCard({ result }: Props) {
  const { score, level, findings, ingredients, benefits } = result;
  const activeProfileIds = useProfiles((s) => s.activeProfileIds);

  // Build verdict lines for each active focused profile (skip "custom").
  const verdicts = activeProfileIds
    .filter((id) => id !== "custom" && PROFILE_VERDICTS[id])
    .map((id) => ({ id, ...PROFILE_VERDICTS[id][level] }));
  const tone =
    level === "good"
      ? "from-primary to-accent text-primary-foreground"
      : level === "ok"
      ? "from-warning to-warning text-warning-foreground"
      : "from-destructive to-destructive text-destructive-foreground";

  const label = level === "good" ? "Hyvä" : level === "ok" ? "Kohtuullinen" : "Varottava";

  return (
    <div className="space-y-3">
      <div className={cn("rounded-3xl p-6 shadow-soft bg-gradient-to-br", tone)}>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm opacity-90">Pisteet</p>
            <p className="text-5xl font-bold tracking-tight">{score}</p>
            <p className="text-sm font-medium mt-1">{label}</p>
          </div>
          <div className="text-right text-sm space-y-1 opacity-95">
            <p>{ingredients.length} ainesosaa</p>
            <p>{findings.length} huomiota</p>
          </div>
        </div>
      </div>

      {verdicts.length > 0 && (
        <div className="glass-card p-4 space-y-1.5">
          {verdicts.map(({ id, icon, text }) => (
            <p key={id} className="text-sm font-medium flex items-center gap-2">
              <span className="text-base leading-none">{icon}</span>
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
