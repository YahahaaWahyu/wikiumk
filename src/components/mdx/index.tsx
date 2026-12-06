import Link from "next/link";
import { Children } from "react";
import type { ComponentProps, ReactNode } from "react";
import { CodeBlock } from "./CodeBlock";
import { Mermaid } from "./Mermaid";

function Anchor({ href = "", children, ...rest }: ComponentProps<"a">) {
  if (href.startsWith("#")) {
    return (
      <a href={href} className="link-inline font-medium text-ink" {...rest}>
        {children}
      </a>
    );
  }
  const isExternal = /^[a-z][a-z0-9+.-]*:/i.test(href);
  if (!isExternal) {
    return (
      <Link href={href} className="link-inline font-medium text-ink" {...rest}>
        {children}
      </Link>
    );
  }
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="link-inline font-medium text-ink"
      {...rest}
    >
      {children}
    </a>
  );
}

function Code({ children, ...rest }: ComponentProps<"code">) {
  const isBlock = "data-language" in rest || "data-theme" in rest;
  if (isBlock) return <code {...rest}>{children}</code>;
  return (
    <code
      {...rest}
      className="rounded-md border border-line bg-chrome px-1.5 py-0.5 font-mono text-[13px] text-ink"
    >
      {children}
    </code>
  );
}

function Table({ children, ...rest }: ComponentProps<"table">) {
  return (
    <div className="my-6 overflow-x-auto rounded-xl border border-line">
      <table {...rest} className="w-full border-collapse text-[14px]">
        {children}
      </table>
    </div>
  );
}

export function BlogImage({
  src,
  alt = "",
  title,
  width,
  height,
  ...rest
}: ComponentProps<"img">) {
  const img = (
    // Ukuran gambar dari markdown artikel dinamis sehingga img biasa dipakai
    // eslint-disable-next-line @next/next/no-img-element
    <img
      {...rest}
      src={src}
      alt={alt}
      title={title}
      width={width}
      height={height}
      loading="lazy"
      className="my-6 rounded-xl border border-line bg-chrome"
    />
  );
  if (width && height) return img;
  return <span className="my-6 block aspect-[3/2] overflow-hidden rounded-xl">{img}</span>;
}

function extractText(node: ReactNode): string {
  if (node == null || typeof node === "boolean") return "";
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(extractText).join("");
  if (typeof node === "object" && "props" in node) {
    const { children } = (node as { props: { children?: ReactNode } }).props;
    return extractText(children);
  }
  return "";
}

function figurePre(children: ReactNode): ReactNode {
  const pre = Children.toArray(children).find(
    (c) => typeof c === "object" && c !== null && (c as { type?: unknown }).type === "pre",
  );
  return pre ?? children;
}

function figureLanguage(children: ReactNode): string | undefined {
  const pre = figurePre(children);
  if (!pre || typeof pre !== "object" || !("props" in pre)) return undefined;
  const lang = (pre as { props: Record<string, unknown> }).props["data-language"];
  return typeof lang === "string" ? lang : undefined;
}

export const mdxComponents = {
  h1: (props: ComponentProps<"h1">) => (
    <h1
      {...props}
      className="mt-10 scroll-mt-24 font-serif text-[28px] leading-[1.15] tracking-[-0.02em] text-ink"
    />
  ),
  h2: (props: ComponentProps<"h2">) => (
    <h2
      {...props}
      className="mt-9 scroll-mt-24 border-t border-line pt-6 font-serif text-[23px] leading-[1.2] tracking-[-0.015em] text-ink"
    />
  ),
  h3: (props: ComponentProps<"h3">) => (
    <h3
      {...props}
      className="mt-7 scroll-mt-24 text-[18px] font-semibold leading-snug text-ink"
    />
  ),
  h4: (props: ComponentProps<"h4">) => (
    <h4 {...props} className="mt-5 scroll-mt-24 text-[16px] font-semibold leading-snug text-ink" />
  ),
  h5: (props: ComponentProps<"h5">) => (
    <h5 {...props} className="mt-4 scroll-mt-24 text-[14px] font-semibold text-ink" />
  ),
  h6: (props: ComponentProps<"h6">) => (
    <h6 {...props} className="mt-4 scroll-mt-24 text-[13px] font-medium text-muted" />
  ),
  p: (props: ComponentProps<"p">) => <p {...props} className="my-4 leading-[1.7] text-ink/90" />,
  a: Anchor,
  ul: (props: ComponentProps<"ul">) => (
    <ul {...props} className="my-4 list-disc space-y-1.5 pl-6 leading-[1.7] text-ink/90" />
  ),
  ol: (props: ComponentProps<"ol">) => (
    <ol {...props} className="my-4 list-decimal space-y-1.5 pl-6 leading-[1.7] text-ink/90" />
  ),
  li: (props: ComponentProps<"li">) => (
    <li {...props} className="[&:has(input[type=checkbox])]:list-none" />
  ),
  input: (props: ComponentProps<"input">) => (
    <input
      aria-label={props.type === "checkbox" ? "Status item tugas" : undefined}
      {...props}
    />
  ),
  blockquote: (props: ComponentProps<"blockquote">) => (
    <blockquote
      {...props}
      className="my-6 rounded-r-xl border-l-2 border-brand-ink bg-chrome/60 py-3 pr-4 pl-5 text-muted"
    />
  ),
  font: ({ color, children }: { color?: string; children?: ReactNode }) => (
    <span style={{ color }}>{children}</span>
  ),
  hr: (props: ComponentProps<"hr">) => <hr {...props} className="my-10 border-line" />,
  table: Table,
  th: (props: ComponentProps<"th">) => (
    <th
      {...props}
      className="border-b border-line bg-chrome/80 px-4 py-2.5 text-left text-[13px] font-semibold text-ink"
    />
  ),
  td: (props: ComponentProps<"td">) => (
    <td {...props} className="border-t border-line px-4 py-2.5 text-ink/90" />
  ),
  code: Code,
  img: BlogImage,
  BlogImage,
  figure: (props: ComponentProps<"figure">) => {
    if (!("data-rehype-pretty-code-figure" in props)) return <figure {...props} />;
    const rawText = extractText(figurePre(props.children));
    if (figureLanguage(props.children) === "mermaid") {
      return <Mermaid chart={rawText} />;
    }
    return (
      <CodeBlock rawText={rawText}>
        <figure {...props} />
      </CodeBlock>
    );
  },
};
