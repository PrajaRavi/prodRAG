import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

interface Props {
  content: string;
}

export default function MarkdownRenderer({ content }: Props) {
  return (
    <div className="prose prose-invert prose-zinc max-w-none text-zinc-200">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h1: ({ children }) => (
            <h1 className="mb-2 mt-4 text-2xl font-bold tracking-tight text-zinc-100 sm:text-3xl">
              {children}
            </h1>
          ),

          h2: ({ children }) => (
            <h2 className="mb-2 mt-3 text-xl font-semibold tracking-tight text-zinc-100 sm:text-2xl">
              {children}
            </h2>
          ),

          h3: ({ children }) => (
            <h3 className="mb-1 mt-2 text-lg font-semibold text-zinc-200">
              {children}
            </h3>
          ),

          p: ({ children }) => (
            <p className="mb-2.5 leading-relaxed text-zinc-300 last:mb-0">
              {children}
            </p>
          ),

          ul: ({ children }) => (
            <ul className="mb-3 list-disc pl-5 space-y-1 text-zinc-300">
              {children}
            </ul>
          ),

          ol: ({ children }) => (
            <ol className="mb-3 list-decimal pl-5 space-y-1 text-zinc-300">
              {children}
            </ol>
          ),

          li: ({ children }) => (
            <li className="leading-relaxed">{children}</li>
          ),

          blockquote: ({ children }) => (
            <blockquote className="my-3 border-l-2 border-zinc-600 bg-zinc-900/60 px-4 py-2 italic text-zinc-300 rounded-r-md">
              {children}
            </blockquote>
          ),

          code({ children, ...props }) {
            return (
              <code
                {...props}
                className="rounded border border-zinc-800 bg-zinc-950 px-1.5 py-0.5 font-mono text-xs text-zinc-200"
              >
                {children}
              </code>
            );
          },

          pre({ children }) {
            return (
              <pre className="my-3 overflow-x-auto rounded-lg border border-zinc-800 bg-zinc-950 p-3 font-mono text-xs text-zinc-200">
                {children}
              </pre>
            );
          },

          table({ children }) {
            return (
              <div className="my-3 overflow-x-auto rounded-lg border border-zinc-800">
                <table className="w-full text-left text-xs text-zinc-300">
                  {children}
                </table>
              </div>
            );
          },

          th({ children }) {
            return (
              <th className="border-b border-zinc-800 bg-zinc-900/80 px-3 py-2 font-semibold text-zinc-100">
                {children}
              </th>
            );
          },

          td({ children }) {
            return (
              <td className="border-b border-zinc-800/60 px-3 py-2">
                {children}
              </td>
            );
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
