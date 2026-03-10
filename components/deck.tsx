type DeckProps = {
  name: string;
  description: string;
  visibility: "public" | "private";
  tags: string[];
};

export function Deck({ name, description, visibility, tags }: DeckProps) {
  const isPublic = visibility === "public";
  return (
    <section className="mb-6 rounded-2xl border border-zinc-200 bg-white/90 p-6 shadow-[0_18px_40px_-35px_rgba(0,0,0,0.55)]">
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <h2 className="text-2xl font-black tracking-tight text-zinc-700">{name}</h2>
        <span
          className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wider ${isPublic ? "bg-sky-100 text-sky-700" : "bg-zinc-200 text-zinc-700"
            }`}
        >
          {visibility}
        </span>
      </div>

      <p className="mb-4 text-zinc-600">{description}</p>

      <div className="flex flex-wrap gap-2">
        {tags.map((tag) => (
          <span
            key={tag}
            className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700"
          >
            {tag}
          </span>
        ))}
      </div>
    </section>
  );
}
