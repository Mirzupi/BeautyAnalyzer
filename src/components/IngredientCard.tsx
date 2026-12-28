import { AnalyzedIngredient, displayName } from "@/utils/analyzeIngredients";
import { SEVERITY_META, BENEFIT_META } from "@/data/ingredients";
import { cn } from "@/lib/utils";

interface Props {
  item: AnalyzedIngredient;
  onClick?: () => void;
}

export default function IngredientCard({ item, onClick }: Props) {
  const { match, raw, fuzzyMatched, partialMatched } = item;
  const severity = match?.categories[0];
  const meta = severity ? SEVERITY_META[severity] : null;

  const tone =
    !match || !severity
      ? "bg-card border-border"
      : severity === "harmful" || severity === "pregnancy"
      ? "bg-destructive/5 border-destructive/30"
      : severity === "fragrance" || severity === "allergen" || severity === "comedogenic" || severity === "alcohol"
      ? "bg-warning/10 border-warning/30"
      : severity === "note"
      ? "bg-primary-light/40 border-primary/30"
      : "bg-muted border-border";

  return (
    <button
      onClick={onClick}
      className={cn(
        "w-full text-left p-3 rounded-xl border transition-all hover:shadow-card",
        tone
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="font-medium text-sm truncate">
            {displayName(item)}
            {fuzzyMatched && (
              <span
                title={`Listassa luki: "${raw}"`}
                className="ml-1.5 text-[10px] font-normal text-muted-foreground/70 align-middle"
              >
                ~korjattu
              </span>
            )}
          </p>
          {match ? (
            <p className="text-xs text-muted-foreground line-clamp-1">
              {partialMatched && `${match.name}: `}
              {match.description}
            </p>
          ) : (
            <p className="text-xs text-muted-foreground">Ei tunnistettu</p>
          )}
        </div>
        {match?.unassessed && (
          <span className="shrink-0 rounded-full border border-border px-2 py-0.5 text-[10px] text-muted-foreground">
            Ei arvioitu
          </span>
        )}
        {meta && <span className="text-base shrink-0">{meta.emoji}</span>}
      </div>
      {match && (match.categories.length > 0 || (match.benefits && match.benefits.length > 0)) && (
        <div className="flex flex-wrap items-center gap-1 mt-2">
          {match.categories.map((c) => (
            <span key={c} className="text-[10px] uppercase tracking-wide font-semibold px-2 py-0.5 rounded-full bg-background/60 text-muted-foreground">
              {SEVERITY_META[c].label}
            </span>
          ))}
          {match.benefits && match.benefits.length > 0 && (
            <span className="flex gap-0.5 ml-auto">
              {match.benefits.map((b) => (
                <span key={b} title={BENEFIT_META[b].label} className="text-sm leading-none">
                  {BENEFIT_META[b].emoji}
                </span>
              ))}
            </span>
          )}
        </div>
      )}
    </button>
  );
}
