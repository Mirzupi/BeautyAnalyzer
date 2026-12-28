import { ExternalLink } from "lucide-react";

interface Props {
  brand?: string;
  product?: string;
}

export default function GoogleSearchButton({ brand, product }: Props) {
  if (!brand && !product) return null;

  const query = encodeURIComponent(`${brand || ""} ${product || ""} INCI`.trim());
  const url = `https://www.google.com/search?q=${query}`;

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-primary-foreground font-medium text-sm hover:opacity-90 transition shadow-soft"
    >
      <ExternalLink className="w-4 h-4" />
      Hae INCI Googlesta
    </a>
  );
}
