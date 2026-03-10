import { DeckPageContent } from "@/components/deck-page-content";

type DeckDetailsPageProps = {
  params: Promise<{ deckId: string }>;
};

export default async function DeckDetailsPage({ params }: DeckDetailsPageProps) {
  const { deckId } = await params;

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden px-6 py-16">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(16,185,129,0.25),transparent_30%),radial-gradient(circle_at_80%_0%,rgba(14,116,144,0.18),transparent_35%),linear-gradient(to_bottom_right,#f6f7fb,#f8fafc)]" />

      <DeckPageContent deckId={deckId} />
    </main>
  );
}
