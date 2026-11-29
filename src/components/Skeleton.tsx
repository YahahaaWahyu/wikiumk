export function SkeletonCard() {
  return (
    <div className="flex flex-col animate-pulse">
      <div className="h-5 w-20 rounded-[10px] bg-fill" />
      <div className="mt-3 h-[18px] w-4/5 rounded-md bg-fill" />
      <div className="mt-4 sm:mt-[30px]">
        <div className="h-5 w-full rounded bg-fill sm:h-4" />
        <div className="h-5 w-[92%] rounded bg-fill sm:h-4" />
        <div className="h-5 w-4/5 rounded bg-fill sm:h-4" />
      </div>
      <div className="mt-4 h-4 w-30 rounded bg-fill sm:mt-[27px]" />
    </div>
  );
}

export function SkeletonChip() {
  return <div className="inline-flex h-7 w-20 animate-pulse rounded-full bg-fill" />;
}

export function SkeletonArticleDetail() {
  return (
    <div className="animate-pulse">
      <div className="h-4 w-32 rounded bg-chrome" />
      <div className="mt-3 space-y-2">
        <div className="h-[29px] w-3/4 rounded-md bg-fill lg:h-[39px]" />
        <div className="h-[29px] w-1/2 rounded-md bg-fill lg:h-[39px]" />
      </div>
      <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2">
        <div className="h-4 w-20 rounded bg-chrome" />
        <div className="h-4 w-24 rounded bg-chrome" />
        <div className="h-4 w-16 rounded bg-chrome" />
      </div>
      <div className="mt-4 inline-block h-5 w-20 rounded-[10px] bg-chrome" />
      <div className="mt-6 border-t border-line" />
      <div className="mt-[34px] space-y-[11px]">
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            className={`h-[15px] rounded bg-fill ${i % 4 === 3 ? "w-2/3" : "w-full"}`}
          />
        ))}
      </div>
    </div>
  );
}

export function SkeletonTableRow() {
  return (
    <tr className="border-b border-line animate-pulse">
      <td className="h-[56px] px-4 align-middle">
        <div className="h-[13px] w-80 rounded bg-fill" />
      </td>
      <td className="h-[56px] px-4 align-middle">
        <div className="h-[13px] w-[72px] rounded bg-fill" />
      </td>
      <td className="h-[56px] px-4 align-middle">
        <div className="h-[13px] w-16 rounded bg-fill" />
      </td>
      <td className="h-[56px] px-4 align-middle">
        <div className="h-[13px] w-[88px] rounded bg-fill" />
      </td>
      <td className="h-[56px] px-4 align-middle">
        <span className="flex items-center gap-[6px]">
          <div className="h-8 w-16 rounded-md bg-fill" />
          <div className="h-8 w-16 rounded-md bg-fill" />
        </span>
      </td>
    </tr>
  );
}

