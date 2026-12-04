/** Issuer detail (FR-6). TODO(R-5.8). */
export default async function IssuerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  return (
    <section className="space-y-4">
      <h1 className="text-2xl font-semibold">Issuer: {id}</h1>
      <p className="text-sm text-neutral-600 dark:text-neutral-400">Issuer detail (R-5.8)</p>
    </section>
  );
}
