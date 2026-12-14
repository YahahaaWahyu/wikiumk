export default function ForumLoading() {
  return (
    <div className="mx-auto w-full max-w-[1360px] px-4 py-8 sm:px-6 lg:px-10 lg:py-10">
      <div className="h-10 w-64 rounded-xl bg-chrome" />
      <div className="mt-2 h-5 w-96 max-w-full rounded bg-chrome/70" />
      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-[240px_minmax(0,1fr)_300px]">
        <div className="hidden h-72 rounded-2xl bg-chrome/50 lg:block" />
        <div className="space-y-4">
          <div className="h-14 rounded-2xl bg-chrome/60" />
          <div className="h-44 rounded-2xl bg-chrome/50" />
          <div className="h-44 rounded-2xl bg-chrome/50" />
          <div className="h-44 rounded-2xl bg-chrome/50" />
        </div>
        <div className="hidden h-72 rounded-2xl bg-chrome/50 lg:block" />
      </div>
    </div>
  );
}
