import Modal from "./Modal";
import { usePreferences } from "@/store/usePreferences";
import { SEVERITY_META, Severity } from "@/data/ingredients";

interface Props {
  open: boolean;
  onClose: () => void;
}

/**
 * Quick-access toggle list for the "Omat asetukset" profile.
 *
 * Same data model as the Settings page (`usePreferences.filters`), but
 * surfaced as a modal so users can fine-tune what they want to avoid
 * without leaving the analyzer view. Changes persist immediately via
 * the zustand store.
 */
export default function CustomFiltersModal({ open, onClose }: Props) {
  const filters = usePreferences((s) => s.filters);
  const setFilter = usePreferences((s) => s.setFilter);
  const keys = Object.keys(filters) as Severity[];

  return (
    <Modal open={open} onClose={onClose} title="Omat asetukset">
      <div className="space-y-3">
        <p className="text-sm text-muted-foreground">
          Valitse kategoriat, joita haluat välttää kosmetiikassa. Muutokset
          tallentuvat heti.
        </p>
        <div className="space-y-1">
          {keys.map((k) => (
            <label
              key={k}
              className="flex items-center justify-between py-2.5 border-b last:border-b-0 border-border/60"
            >
              <div className="flex items-center gap-3">
                <span className="text-lg">{SEVERITY_META[k].emoji}</span>
                <span className="text-sm font-medium">{SEVERITY_META[k].label}</span>
              </div>
              <button
                role="switch"
                aria-checked={filters[k]}
                aria-label={SEVERITY_META[k].label}
                onClick={() => setFilter(k, !filters[k])}
                className={`relative w-11 h-6 rounded-full transition-colors ${
                  filters[k] ? "bg-primary" : "bg-muted"
                }`}
              >
                <span
                  className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-card shadow transition-transform ${
                    filters[k] ? "translate-x-5" : ""
                  }`}
                />
              </button>
            </label>
          ))}
        </div>
        <p className="text-xs text-muted-foreground pt-2">
          Lisätoimintoja (esim. omat allergeenit) löydät Asetukset-välilehdeltä.
        </p>
      </div>
    </Modal>
  );
}
