export const inputClass =
  "h-11 w-full rounded-xl border border-line-strong bg-surface px-3.5 text-[15px] text-ink placeholder:text-muted transition-colors duration-150 focus:border-brand focus:outline-none";

export default function Field({
  htmlFor,
  label,
  counter,
  children,
}: {
  htmlFor: string;
  label: string;
  counter?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-4">
        <label htmlFor={htmlFor} className="text-[14px] font-medium text-ink">
          {label}
        </label>
        {counter}
      </div>
      <div className="mt-2">{children}</div>
    </div>
  );
}
