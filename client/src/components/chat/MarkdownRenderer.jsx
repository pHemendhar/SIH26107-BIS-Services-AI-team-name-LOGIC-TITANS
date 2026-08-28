import React from 'react';
import { ExternalLink, CheckCircle2, AlertCircle, FileText } from 'lucide-react';

/**
 * Custom GovTech Markdown Renderer
 * Safely parses and renders Markdown typography with GovTech design tokens.
 */
export default function MarkdownRenderer({ content = '', onStandardClick }) {
  if (!content) return null;

  // Split content into paragraph/block chunks
  const lines = content.split('\n');
  const elements = [];
  let currentList = [];
  let listType = null; // 'ul' | 'ol'
  let keyIndex = 0;

  const flushList = () => {
    if (currentList.length > 0) {
      if (listType === 'ol') {
        elements.push(
          <ol key={`ol-${keyIndex++}`} className="list-decimal list-outside pl-5 my-2.5 space-y-1.5 text-slate-700 text-sm">
            {currentList.map((item, idx) => (
              <li key={idx} className="leading-relaxed">
                {renderInlineFormatting(item, onStandardClick)}
              </li>
            ))}
          </ol>
        );
      } else {
        elements.push(
          <ul key={`ul-${keyIndex++}`} className="list-disc list-outside pl-5 my-2.5 space-y-1.5 text-slate-700 text-sm marker:text-saffron-500">
            {currentList.map((item, idx) => (
              <li key={idx} className="leading-relaxed">
                {renderInlineFormatting(item, onStandardClick)}
              </li>
            ))}
          </ul>
        );
      }
      currentList = [];
      listType = null;
    }
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      flushList();
      continue;
    }

    // Heading 3: ### Title
    if (trimmed.startsWith('### ')) {
      flushList();
      elements.push(
        <h3 key={`h3-${keyIndex++}`} className="text-base font-bold text-navy-900 mt-4 mb-2 flex items-center gap-2 border-b border-slate-100 pb-1.5">
          {renderInlineFormatting(trimmed.replace(/^###\s+/, ''), onStandardClick)}
        </h3>
      );
      continue;
    }

    // Heading 4: #### Title
    if (trimmed.startsWith('#### ')) {
      flushList();
      elements.push(
        <h4 key={`h4-${keyIndex++}`} className="text-sm font-semibold text-navy-800 mt-3 mb-1.5 flex items-center gap-1.5">
          {renderInlineFormatting(trimmed.replace(/^####\s+/, ''), onStandardClick)}
        </h4>
      );
      continue;
    }

    // Heading 2: ## Title
    if (trimmed.startsWith('## ')) {
      flushList();
      elements.push(
        <h2 key={`h2-${keyIndex++}`} className="text-lg font-extrabold text-navy-900 mt-5 mb-2">
          {renderInlineFormatting(trimmed.replace(/^##\s+/, ''), onStandardClick)}
        </h2>
      );
      continue;
    }

    // Numbered list: 1. item
    const olMatch = trimmed.match(/^(\d+)\.\s+(.*)/);
    if (olMatch) {
      if (listType !== 'ol') flushList();
      listType = 'ol';
      currentList.push(olMatch[2]);
      continue;
    }

    // Bullet list: • item, - item, * item
    if (trimmed.startsWith('• ') || trimmed.startsWith('- ') || (trimmed.startsWith('* ') && !trimmed.startsWith('**'))) {
      if (listType !== 'ul') flushList();
      listType = 'ul';
      currentList.push(trimmed.replace(/^[•\-*]\s+/, ''));
      continue;
    }

    // Blockquote: > text
    if (trimmed.startsWith('> ')) {
      flushList();
      elements.push(
        <div key={`bq-${keyIndex++}`} className="p-3 my-2.5 bg-saffron-50/60 border-l-4 border-saffron-500 rounded-r-lg text-slate-700 text-sm leading-relaxed">
          {renderInlineFormatting(trimmed.replace(/^>\s+/, ''), onStandardClick)}
        </div>
      );
      continue;
    }

    // Divider: ---
    if (trimmed === '---') {
      flushList();
      elements.push(<hr key={`hr-${keyIndex++}`} className="my-3 border-slate-200" />);
      continue;
    }

    // Regular paragraph
    flushList();
    elements.push(
      <p key={`p-${keyIndex++}`} className="text-sm text-slate-700 leading-relaxed my-2">
        {renderInlineFormatting(trimmed, onStandardClick)}
      </p>
    );
  }

  flushList();

  return <div className="space-y-1 text-slate-800">{elements}</div>;
}

/**
 * Format inline text (Bold, Code, Links, IS Standard badges)
 */
function renderInlineFormatting(text, onStandardClick) {
  if (!text) return text;

  // Split on bold (**...**), inline code (`...`), and markdown links [title](url)
  const regex = /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g;
  const parts = text.split(regex);

  return parts.map((part, index) => {
    if (!part) return null;

    // Bold text **example**
    if (part.startsWith('**') && part.endsWith('**')) {
      const inner = part.slice(2, -2);
      // Check if it's an IS Standard like IS 1293:2019
      const isMatch = inner.match(/^(IS\s+\d+[^)]*)/i);
      if (isMatch && onStandardClick) {
        return (
          <button
            key={index}
            type="button"
            onClick={() => onStandardClick(isMatch[1])}
            className="inline-flex items-center gap-1 font-bold text-navy-900 bg-slate-100 hover:bg-saffron-100 px-1.5 py-0.5 rounded text-xs transition-colors border border-slate-200"
            title={`Inspect ${isMatch[1]}`}
          >
            <FileText className="w-3 h-3 text-saffron-600" />
            {inner}
          </button>
        );
      }
      return <strong key={index} className="font-bold text-navy-900">{inner}</strong>;
    }

    // Inline code `example`
    if (part.startsWith('`') && part.endsWith('`')) {
      const inner = part.slice(1, -1);
      return (
        <code key={index} className="px-1.5 py-0.5 mx-0.5 bg-slate-100 text-navy-800 font-mono text-xs rounded border border-slate-200/80">
          {inner}
        </code>
      );
    }

    // Markdown link [title](url)
    const linkMatch = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (linkMatch) {
      const [, label, url] = linkMatch;
      return (
        <a
          key={index}
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-saffron-600 hover:text-saffron-700 font-semibold underline underline-offset-2 transition-colors"
        >
          {label}
          <ExternalLink className="w-3 h-3 inline opacity-80" />
        </a>
      );
    }

    // Regular text (handle *italic*)
    if (part.includes('*')) {
      const italicParts = part.split(/(\*[^*]+\*)/g);
      return italicParts.map((ip, i) => {
        if (ip.startsWith('*') && ip.endsWith('*')) {
          return <em key={`${index}-${i}`} className="italic text-slate-600">{ip.slice(1, -1)}</em>;
        }
        return ip;
      });
    }

    return part;
  });
}
