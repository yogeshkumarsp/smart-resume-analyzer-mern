
import { memo, useMemo } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { normalizeMarkdown } from '../utils/markdownUtils';

const markdownComponents = {
    h1: ({ children }) => (
        <h1 className="text-base font-bold text-slate-900 mt-4 mb-2 first:mt-0 border-b border-slate-200 pb-1">
            {children}
        </h1>
    ),

    h2: ({ children }) => (
        <h2 className="text-[15px] font-bold text-slate-900 mt-3.5 mb-1.5 first:mt-0">
            {children}
        </h2>
    ),

    h3: ({ children }) => (
        <h3 className="text-sm font-semibold text-emerald-800 mt-3 mb-1 first:mt-0">
            {children}
        </h3>
    ),

    p: ({ children }) => (
        <p className="text-sm leading-relaxed text-slate-800 mb-2.5 last:mb-0 break-words">
            {children}
        </p>
    ),

    strong: ({ children }) => (
        <strong className="font-semibold text-slate-900">
            {children}
        </strong>
    ),

    em: ({ children }) => (
        <em className="italic">
            {children}
        </em>
    ),

    ul: ({ children }) => (
        <ul className="list-disc pl-5 space-y-1.5 my-2 text-sm text-slate-800">
            {children}
        </ul>
    ),

    ol: ({ children }) => (
        <ol className="list-decimal pl-5 space-y-1.5 my-2 text-sm text-slate-800">
            {children}
        </ol>
    ),

    li: ({ children }) => (
        <li className="leading-relaxed">
            {children}
        </li>
    ),

    blockquote: ({ children }) => (
        <blockquote className="my-2.5 pl-3.5 border-l-3 border-emerald-500 bg-emerald-50/50 py-1.5 pr-3 rounded-r-lg text-slate-700 italic">
            {children}
        </blockquote>
    ),

    table: ({ children }) => (
        <div className="my-3 w-full overflow-x-auto rounded-xl border border-slate-200 bg-white">
            <table className="w-full border-collapse text-left text-xs sm:text-sm">
                {children}
            </table>
        </div>
    ),

    thead: ({ children }) => (
        <thead className="bg-slate-50 border-b border-slate-200 text-slate-700">
            {children}
        </thead>
    ),

    th: ({ children }) => (
        <th className="px-3 py-2 font-semibold whitespace-nowrap">
            {children}
        </th>
    ),

    td: ({ children }) => (
        <td className="px-3 py-2 border-t border-slate-100 text-slate-700 align-top">
            {children}
        </td>
    ),

    pre: ({ children }) => (
        <pre className="my-2.5 p-3 rounded-xl bg-slate-900 text-slate-100 text-xs font-mono overflow-x-auto max-w-full">
            {children}
        </pre>
    ),

    code: ({ className, children, ...props }) => {
        const isBlock = Boolean(className);

        if (isBlock) {
            return (
                <code
                    className={`${className} font-mono text-xs`}
                    {...props}
                >
                    {children}
                </code>
            );
        }

        return (
            <code
                className="px-1.5 py-0.5 rounded-md bg-slate-200/80 text-emerald-800 font-mono text-xs break-words"
                {...props}
            >
                {children}
            </code>
        );
    },

    a: ({ href, children }) => (
        <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="text-emerald-700 underline underline-offset-2 hover:text-emerald-800 font-medium break-all"
        >
            {children}
        </a>
    ),

    hr: () => (
        <hr className="my-3 border-slate-200" />
    ),

    input: ({ checked, type }) =>
        type === 'checkbox' ? (
            <input
                type="checkbox"
                checked={Boolean(checked)}
                readOnly
                className="mr-2 accent-emerald-600 align-middle"
            />
        ) : null
};

const ChatMessageMarkdown = memo(({ content }) => {
    const normalizedContent = useMemo(
        () => normalizeMarkdown(content),
        [content]
    );

    return (
        <div className="min-w-0 max-w-full">
            <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={markdownComponents}
            >
                {normalizedContent}
            </ReactMarkdown>
        </div>
    );
});

ChatMessageMarkdown.displayName = 'ChatMessageMarkdown';

export default ChatMessageMarkdown;
