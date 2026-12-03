import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

interface MarkdownRendererProps {
  content: string;
}

export function MarkdownRenderer({ content }: MarkdownRendererProps) {
  return (
    <div className="prose prose-base max-w-none text-gray-800 prose-headings:font-bold prose-headings:tracking-tight prose-headings:text-gray-900 prose-h2:mt-8 prose-h2:mb-3 prose-h2:text-xl prose-p:text-base prose-p:leading-relaxed prose-p:text-gray-700 prose-li:text-base prose-li:leading-relaxed prose-li:text-gray-700 prose-strong:text-gray-900 prose-a:text-[#4F46E5] prose-a:underline prose-code:rounded prose-code:bg-[#F5F3FF] prose-code:px-1.5 prose-code:py-0.5 prose-code:text-sm prose-code:font-medium prose-code:text-[#4F46E5] prose-code:before:content-none prose-code:after:content-none">
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
    </div>
  );
}
