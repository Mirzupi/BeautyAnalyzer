import { useEffect, useState } from "react";
import { useFavorites, FavoriteItem } from "@/store/useFavorites";
import { Trash2, Heart, ChevronLeft, Star } from "lucide-react";
import AnalyzerView from "@/components/AnalyzerView";

function StarRating({ rating }: { rating: number }) {
  return (
    <span style={{ display: "inline-flex", gap: 1 }}>
      {[1, 2, 3, 4, 5].map((s) => (
        <Star
          key={s}
          size={12}
          fill={s <= rating ? "#C8A040" : "none"}
          stroke={s <= rating ? "#C8A040" : "#ccc"}
          strokeWidth={1.5}
        />
      ))}
    </span>
  );
}

export default function Favorites() {
  const { items, load, remove, loaded } = useFavorites();
  const [openItem, setOpenItem] = useState<FavoriteItem | null>(null);

  useEffect(() => {
    if (!loaded) load();
  }, [loaded, load]);

  if (openItem) {
    return (
      <div className="space-y-4">
        <button
          onClick={() => setOpenItem(null)}
          className="inline-flex items-center gap-1 text-sm text-primary-dark font-medium"
        >
          <ChevronLeft className="w-4 h-4" /> Takaisin suosikkeihin
        </button>

        {/* Tuotekortti yhteenvetona */}
        <div className="glass-card p-4 space-y-2">
          <div className="flex gap-3 items-center">
            {openItem.image ? (
              <img src={openItem.image} alt="" className="w-14 h-14 rounded-xl object-cover" />
            ) : (
              <div className="w-14 h-14 rounded-xl mint-gradient flex items-center justify-center text-primary-foreground font-bold text-lg">
                {openItem.score}
              </div>
            )}
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-sm truncate">{openItem.name}</p>
              {openItem.brand && <p className="text-xs text-muted-foreground">{openItem.brand}</p>}
              <div className="flex flex-wrap gap-2 mt-1">
                {openItem.category && (
                  <span className="text-xs px-2 py-0.5 rounded-full bg-secondary">{openItem.category}</span>
                )}
                {openItem.size && (
                  <span className="text-xs px-2 py-0.5 rounded-full bg-secondary">{openItem.size}</span>
                )}
                {openItem.userRating && <StarRating rating={openItem.userRating} />}
              </div>
            </div>
          </div>

          {openItem.userNotes && (
            <p className="text-xs text-muted-foreground italic border-t border-border/60 pt-2">
              {openItem.userNotes}
            </p>
          )}
        </div>

        <AnalyzerView
          key={openItem.id}
          initialText={openItem.inci}
          productName={openItem.name}
          brand={openItem.brand}
          image={openItem.image}
        />
      </div>
    );
  }

  if (!items.length) {
    return (
      <div className="glass-card p-10 text-center space-y-3">
        <Heart className="w-8 h-8 text-primary mx-auto" />
        <p className="font-medium">Ei tallennettuja tuotteita vielä</p>
        <p className="text-sm text-muted-foreground">Tallenna analyysejä "Tallenna suosikiksi" -painikkeella.</p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {items.map((item) => (
        <div
          key={item.id}
          className="glass-card p-3 flex gap-3 items-center cursor-pointer hover:shadow-soft transition-all"
          onClick={() => setOpenItem(item)}
        >
          {item.image ? (
            <img src={item.image} alt="" className="w-14 h-14 rounded-xl object-cover flex-shrink-0" />
          ) : (
            <div className="w-14 h-14 rounded-xl mint-gradient flex items-center justify-center text-primary-foreground font-bold text-lg flex-shrink-0">
              {item.score}
            </div>
          )}

          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <p className="font-medium text-sm truncate">{item.name}</p>
              {item.userRating && <StarRating rating={item.userRating} />}
            </div>

            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 mt-0.5">
              {item.brand && (
                <span className="text-xs text-muted-foreground">{item.brand}</span>
              )}
              {item.category && (
                <span className="text-xs text-muted-foreground">· {item.category}</span>
              )}
              {item.size && (
                <span className="text-xs text-muted-foreground">· {item.size}</span>
              )}
            </div>

            <div className="flex items-center gap-2 mt-1">
              <span className="text-xs text-muted-foreground">Pisteet {item.score}</span>
              {item.findingCount !== undefined && item.findingCount > 0 && (
                <span className="text-xs text-destructive">· {item.findingCount} huomiota</span>
              )}
              {item.detectedBenefits && item.detectedBenefits.length > 0 && (
                <span className="text-xs text-primary-dark">· {item.detectedBenefits.slice(0, 2).join(", ")}</span>
              )}
            </div>

            {item.userNotes && (
              <p className="text-xs text-muted-foreground italic truncate mt-0.5">{item.userNotes}</p>
            )}
          </div>

          <button
            onClick={(e) => {
              e.stopPropagation();
              remove(item.id);
            }}
            aria-label={`Poista ${item.name}`}
            className="w-9 h-9 rounded-full hover:bg-destructive/10 flex items-center justify-center text-destructive flex-shrink-0"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
