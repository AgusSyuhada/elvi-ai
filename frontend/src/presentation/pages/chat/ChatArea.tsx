import { useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
import { Bot, Loader2, FileText, Link as LinkIcon } from 'lucide-react';
import type { Message } from '../../../core/types/chat';

interface ChatAreaProps {
  messages: Message[];
  isLoading: boolean | string;
  isActiveSession: boolean;
}

export default function ChatArea({ messages, isLoading, isActiveSession }: ChatAreaProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const sanitizeTitle = (title: string): string => {
    return title
      .replace(/[\r\n]+/g, ' ')  // Remove newlines
      .replace(/"/g, "'")        // Escape double quotes
      .replace(/\s+/g, ' ')      // Collapse whitespace
      .trim()
      .slice(0, 100);            // Limit length
  };

  const processTextWithCitations = (text: string, sources?: any[]) => {
    if (!sources || sources.length === 0) return text;
    
    let processedText = text;
    // Deteksi format seperti [1], [1, 2], [1,2,3]
    const regex = /\[((?:\d+\s*(?:,\s*)*)+)\]/g;
    
    processedText = processedText.replace(regex, (_match, p1) => {
      const numbers = p1.split(',').map((n: string) => parseInt(n.trim(), 10));
      const badges = numbers.map((num: number) => {
        const sourceIndex = num - 1;
        const source = sources[sourceIndex];
        if (source) {
          const url = source.url || '#';
          if (url === '#') return ''; // Sembunyikan badge untuk sumber internal/database
          
          const safeTitle = sanitizeTitle(source.title || 'Sumber Web');
          // Use angle brackets around URL to safely handle special chars in URLs
          return `[\\[${num}\\]](<${url}> "${safeTitle}")`;
        }
        return `[${num}]`;
      }).filter((b: string) => b !== ''); // Buang yang kosong
      
      // Jika ada lebih dari satu, beri sedikit spasi di antaranya agar rapi, atau kosong jika tidak ada
      return badges.length > 0 ? badges.join(' ') : '';
    });
    
    // Clean up potentially leftover spaces from replaced badges, but preserve newlines
    processedText = processedText.replace(/[ \t]+/g, ' ').replace(/[ \t]+([.,?!])/g, '$1');
    
    return processedText;
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  return (
    <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6">
      {(!isActiveSession || messages.length === 0) ? (
        <div className="h-full flex flex-col items-center justify-center text-slate-400 space-y-4">
          <Bot className="w-16 h-16 text-slate-200" />
          <p>Mulai percakapan baru dengan Elvi</p>
        </div>
      ) : (
        messages.map((msg) => {
          // Only show sources that are actual web URLs (not internal DB or attachment sources)
          const webSources = msg.metadata?.sources?.filter((s: any) => 
            s.url && !s.url.startsWith('#') && s.url.startsWith('http')
          ) || [];
          
          return (
          <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`flex max-w-[95%] md:max-w-[80%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'} items-start gap-3`}>
              <div className={`p-4 shadow-sm ${msg.role === 'user' ? 'bg-slate-100 text-slate-800 rounded-2xl rounded-tr-sm' : 'bg-white border border-slate-200 text-slate-800 rounded-2xl rounded-tl-sm'}`}>
                {msg.role === 'user' ? (
                  <div className="flex flex-col gap-2">
                    {msg.metadata?.status === 'uploading' && (
                      <div className="flex items-center gap-2 text-sm text-blue-600 bg-blue-50/80 p-2.5 rounded-lg border border-blue-100 shadow-sm animate-pulse">
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span className="font-medium">Memproses lampiran lokal...</span>
                      </div>
                    )}
                    

                    {/* Legacy Single Attachment */}
                    {(msg.metadata?.attachmentType === 'text' || (!msg.metadata?.attachmentUrl && msg.metadata?.attachmentName)) && msg.metadata?.attachmentName && !msg.metadata?.attachments && (
                      <a href={msg.metadata.attachmentUrl || '#'} target={msg.metadata.attachmentUrl ? "_blank" : undefined} rel="noopener noreferrer" className={`flex items-center gap-3 bg-slate-200/60 p-3 rounded-xl border border-slate-200/80 text-sm text-slate-700 shadow-sm hover:bg-slate-300/60 transition-colors ${msg.metadata.status === 'uploading' ? 'opacity-50 pointer-events-none' : ''}`}>
                        <div className="bg-white p-1.5 rounded-lg shadow-sm">
                          <FileText className="w-5 h-5 text-blue-500" />
                        </div>
                        <span className="font-medium truncate max-w-[180px]">{msg.metadata.attachmentName}</span>
                      </a>
                    )}
                    
                    {/* New Multiple Attachments */}
                    {msg.metadata?.attachments && msg.metadata.attachments.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {msg.metadata.attachments.map((att, idx) => {
                           const isUrl = att.type === 'url';
                           return (
                              <a key={idx} href={att.url || '#'} target={att.url ? "_blank" : undefined} rel="noopener noreferrer" className={`flex items-center gap-2 bg-slate-200/60 p-2 rounded-xl border border-slate-200/80 text-sm text-slate-700 shadow-sm hover:bg-slate-300/60 transition-colors ${att.status === 'uploading' ? 'opacity-50 pointer-events-none animate-pulse' : ''} ${att.status === 'error' ? 'border-red-300 bg-red-50 text-red-600' : ''}`}>
                                <div className="bg-white p-1.5 rounded-lg shadow-sm flex-shrink-0">
                                  {isUrl ? <LinkIcon className={`w-4 h-4 ${att.status === 'error' ? 'text-red-500' : 'text-blue-500'}`} /> : <FileText className={`w-4 h-4 ${att.status === 'error' ? 'text-red-500' : 'text-blue-500'}`} />}
                                </div>
                                <span className="font-medium truncate max-w-[180px]" title={att.name}>{att.name}</span>
                              </a>
                           )
                        })}
                      </div>
                    )}
                    <p className="whitespace-pre-wrap text-[15px] leading-relaxed pt-1">{msg.text}</p>
                  </div>
                ) : (
                  <>
                    <div className="prose prose-sm prose-slate max-w-none prose-headings:font-semibold prose-h1:text-lg prose-h2:text-base prose-h3:text-base prose-p:leading-relaxed prose-li:leading-relaxed prose-strong:text-slate-900 prose-td:text-sm prose-th:text-sm">
                      <ReactMarkdown 
                        remarkPlugins={[remarkGfm]}
                        rehypePlugins={[rehypeRaw]}
                        components={{
                          img: ({node, ...props}) => <img className="max-h-64 rounded-lg my-2 object-contain" {...props} />,
                          table: ({node, ...props}) => (
                            <div className="overflow-x-auto my-3 rounded-lg border border-slate-200 shadow-sm">
                              <table className="min-w-full divide-y divide-slate-200 text-sm not-prose" {...props} />
                            </div>
                          ),
                          thead: ({node, ...props}) => (
                            <thead className="bg-slate-100 text-left" {...props} />
                          ),
                          tbody: ({node, ...props}) => (
                            <tbody className="divide-y divide-slate-100 bg-white" {...props} />
                          ),
                          tr: ({node, ...props}) => (
                            <tr className="even:bg-slate-50/60 hover:bg-blue-50/40 transition-colors" {...props} />
                          ),
                          th: ({node, ...props}) => (
                            <th className="px-3 py-2.5 text-xs font-semibold text-slate-700 uppercase tracking-wider whitespace-nowrap border-b border-slate-200" {...props} />
                          ),
                          td: ({node, ...props}) => (
                            <td className="px-3 py-2.5 text-slate-700 align-top" {...props} />
                          ),
                          ul: ({node, ...props}) => (
                            <ul className="list-disc pl-5 space-y-1 my-2" {...props} />
                          ),
                          ol: ({node, ...props}) => (
                            <ol className="list-decimal pl-5 space-y-1 my-2" {...props} />
                          ),
                          li: ({node, ...props}) => (
                            <li className="text-slate-700 leading-relaxed [&>ul]:mt-1 [&>ol]:mt-1" {...props} />
                          ),
                          code: ({node, className, children, ...props}) => {
                            const isInline = !className;
                            if (isInline) {
                              return (
                                <code className="bg-slate-100 text-slate-800 rounded px-1.5 py-0.5 text-[13px] font-mono border border-slate-200" {...props}>
                                  {children}
                                </code>
                              );
                            }
                            return (
                              <code className={`${className} block`} {...props}>
                                {children}
                              </code>
                            );
                          },
                          pre: ({node, ...props}) => (
                            <pre className="bg-slate-900 text-slate-100 rounded-lg p-4 overflow-x-auto text-[13px] leading-relaxed my-3 shadow-sm" {...props} />
                          ),
                          blockquote: ({node, ...props}) => (
                            <blockquote className="border-l-4 border-blue-400 bg-blue-50/50 pl-4 py-2 my-3 text-slate-700 italic rounded-r-lg" {...props} />
                          ),
                          hr: ({node, ...props}) => (
                            <hr className="my-4 border-slate-200" {...props} />
                          ),
                          h1: ({node, ...props}) => (
                            <h1 className="text-lg font-bold text-slate-900 mt-5 mb-2 pb-1 border-b border-slate-200" {...props} />
                          ),
                          h2: ({node, ...props}) => (
                            <h2 className="text-base font-bold text-slate-900 mt-4 mb-2" {...props} />
                          ),
                          h3: ({node, ...props}) => (
                            <h3 className="text-base font-semibold text-slate-800 mt-3 mb-1.5" {...props} />
                          ),
                          p: ({node, ...props}) => (
                            <p className="text-[15px] leading-relaxed my-2 text-slate-700" {...props} />
                          ),
                          a: ({node, ...props}) => {
                            const childText = props.children ? props.children.toString() : '';
                            const isCitation = /^\[\d+\]$/.test(childText);
                            
                            if (isCitation) {
                              return (
                                <a 
                                  {...props} 
                                  className="inline-flex items-center justify-center min-w-[1.25rem] h-5 px-1 mx-[1px] text-[10px] font-bold text-white bg-blue-500 rounded hover:bg-blue-600 align-super no-underline transition-colors cursor-pointer" 
                                  target={props.href === '#' ? undefined : "_blank"}
                                  rel={props.href === '#' ? undefined : "noopener noreferrer"}
                                  onClick={(e) => {
                                    if (props.href === '#') {
                                      e.preventDefault(); // Do not navigate if no URL
                                    }
                                  }}
                                >
                                  {props.children}
                                </a>
                              );
                            }
                            return <a {...props} target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline" />;
                          }
                        }}
                      >
                        {processTextWithCitations(msg.text, msg.metadata?.sources)}
                      </ReactMarkdown>
                    </div>
                    
                    {/* Accordion for References */}
                    {webSources.length > 0 && (
                      <div className="mt-4 border-t border-slate-200 pt-3">
                        <details className="text-xs text-slate-500 cursor-pointer group">
                          <summary className="hover:text-blue-500 font-medium select-none flex items-center transition-colors">
                            <span className="mr-1">Lihat {webSources.length} Referensi Web</span>
                            <span className="transform transition-transform group-open:rotate-180">
                              ▼
                            </span>
                          </summary>
                          <ul className="mt-2 ml-2 list-none space-y-2">
                            {msg.metadata?.sources?.map((src: any, i: number) => {
                              if (!src.url) return null; // Sembunyikan sumber internal dari daftar ini
                              return (
                                <li key={i} className="pl-2 border-l-2 border-slate-200">
                                  <a href={src.url} target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline inline-block">
                                      <span className="font-semibold">[{i + 1}]</span> {src.title || 'Sumber Web'}
                                  </a>
                                </li>
                              );
                            })}
                          </ul>
                        </details>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        )})
      )}

    {isLoading && (
        <div className="flex justify-start">
          <div className="flex flex-row items-center gap-3 max-w-[85%]">
            <div className="p-4 rounded-2xl bg-white border border-slate-200 text-slate-500 rounded-tl-sm flex items-center gap-2 shadow-sm">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span className="text-sm">{typeof isLoading === 'string' ? isLoading : 'Elvi sedang berpikir...'}</span>
            </div>
          </div>
        </div>
      )}
      <div ref={messagesEndRef} />
    </div>
  );
}
