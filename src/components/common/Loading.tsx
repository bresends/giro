export function Loading({ text = "Carregando..." }: { text?: string }) {
  return (
    <div role="status" className="flex items-center justify-center p-10">
      <div className="flex flex-col items-center gap-3">
        <div className="size-8 animate-spin rounded-full border-2 border-giro-default border-t-giro-accent" />
        <p className="text-sm text-giro-muted">{text}</p>
      </div>
    </div>
  );
}
