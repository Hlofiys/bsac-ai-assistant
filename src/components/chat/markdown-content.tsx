"use client";

import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";

const components: Components = {
  p: ({ children }) => <p className="mb-2 last:mb-0">{children}</p>,
  h1: ({ children }) => (
    <h1 className="mt-3 mb-2 text-xl font-bold first:mt-0">{children}</h1>
  ),
  h2: ({ children }) => (
    <h2 className="mt-3 mb-2 text-lg font-bold first:mt-0">{children}</h2>
  ),
  h3: ({ children }) => (
    <h3 className="mt-3 mb-2 text-base font-semibold first:mt-0">{children}</h3>
  ),
  h4: ({ children }) => (
    <h4 className="mt-3 mb-2 text-sm font-semibold first:mt-0">{children}</h4>
  ),
  h5: ({ children }) => (
    <h5 className="mt-3 mb-2 text-sm font-semibold first:mt-0">{children}</h5>
  ),
  h6: ({ children }) => (
    <h6 className="mt-3 mb-2 text-sm font-semibold first:mt-0">{children}</h6>
  ),
  ul: ({ children }) => (
    <ul className="mb-2 list-disc space-y-1 pl-5 last:mb-0">{children}</ul>
  ),
  ol: ({ children }) => (
    <ol className="mb-2 list-decimal space-y-1 pl-5 last:mb-0">{children}</ol>
  ),
  li: ({ children }) => <li>{children}</li>,
  strong: ({ children }) => (
    <strong className="font-semibold">{children}</strong>
  ),
  em: ({ children }) => <em>{children}</em>,
  a: ({ children, ...props }) => (
    <a
      {...props}
      className="text-primary font-medium underline underline-offset-2"
      target="_blank"
      rel="noreferrer noopener"
    >
      {children}
    </a>
  ),
  blockquote: ({ children }) => (
    <blockquote className="border-primary/40 mb-2 border-l-4 pl-3 italic last:mb-0">
      {children}
    </blockquote>
  ),
  hr: () => <hr className="border-border my-3" />,
  code: (props) => {
    const { className, children, ...rest } = props;
    const isBlock = Boolean(className) && className?.includes("language-");
    if (isBlock) {
      return (
        <code
          {...rest}
          className="text-foreground bg-foreground/10 block overflow-x-auto rounded-md px-2 py-0.5 font-mono text-[0.85em]"
        >
          {children}
        </code>
      );
    }
    return (
      <code
        {...rest}
        className="bg-primary/10 text-primary rounded px-1 py-0.5 font-mono text-[0.85em]"
      >
        {children}
      </code>
    );
  },
  pre: ({ children }) => (
    <pre className="bg-foreground/5 mb-2 overflow-x-auto rounded-lg p-3 font-mono text-[0.85em] leading-relaxed last:mb-0">
      {children}
    </pre>
  ),
  table: ({ children }) => (
    <div className="mb-2 overflow-x-auto last:mb-0">
      <table className="border-border w-full border-collapse text-sm">
        {children}
      </table>
    </div>
  ),
  thead: ({ children }) => <thead className="bg-muted/60">{children}</thead>,
  th: ({ children }) => (
    <th className="border-border border px-2 py-1 text-left font-semibold">
      {children}
    </th>
  ),
  td: ({ children }) => (
    <td className="border-border border px-2 py-1">{children}</td>
  ),
  input: (props) => <input disabled {...props} />,
};

export function MarkdownContent({ text }: { text: string }) {
  return (
    <div className="[overflow-wrap:anywhere] break-words">
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
        {text}
      </ReactMarkdown>
    </div>
  );
}
