import { cn } from "@/lib/utils";

interface Props {
  items: string[];
  onRemove?: (item: string) => void;
  /** Makes each chip a button. */
  onSelect?: (item: string) => void;
  variant?: "default" | "primary";
}

export default function Chips({ items, onRemove, onSelect, variant = "default" }: Props) {
  if (!items.length) return null;
  return (
    <div className="flex flex-wrap gap-2">
      {items.map((item) => (
        <span
          key={item}
          className={cn(
            "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium",
            variant === "primary"
              ? "bg-primary-light text-primary-dark"
              : "bg-secondary text-secondary-foreground"
          )}
        >
          {onSelect ? <button onClick={() => onSelect(item)}>{item}</button> : item}
          {onRemove && (
            <button onClick={() => onRemove(item)} className="opacity-60 hover:opacity-100">
              ×
            </button>
          )}
        </span>
      ))}
    </div>
  );
}
