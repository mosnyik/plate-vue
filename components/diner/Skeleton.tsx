export function DinerSkeleton({ stage = false }: { stage?: boolean }) {
  return (
    <main className="mx-auto w-full max-w-md flex-1" aria-busy="true">
      {stage ? (
        <div className="h-[430px] w-full animate-pulse bg-stage" />
      ) : (
        <div className="px-4 pt-6">
          <div className="h-8 w-44 animate-pulse rounded-lg bg-surface-2" />
          <div className="mt-4 h-12 animate-pulse rounded-2xl bg-surface-2" />
        </div>
      )}
      <div className="space-y-3 px-4 pt-4">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-[124px] animate-pulse rounded-[20px] bg-surface-1" />
        ))}
      </div>
    </main>
  );
}
