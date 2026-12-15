import { useEffect, useRef, useState } from 'react';
import { FileText, MessageSquare, Send, Sparkles, X } from 'lucide-react';
import { SkeletonBox } from './Skeleton';

const QUICK_PROMPTS = [
  "Summarize today's shoot",
  'Who is called at 07:00 AM?',
  'Draft a WhatsApp call message',
];

function renderInlineBold(text) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={i} className="font-semibold text-[#141414]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return part;
  });
}

function FormattedMessage({ content, isUser }) {
  if (isUser) return <span>{content}</span>;
  const lines = content.split('\n');
  return (
    <div className="space-y-1">
      {lines.map((line, idx) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={idx} className="h-1" />;
        if (trimmed.startsWith('* ') || trimmed.startsWith('- ')) {
          return (
            <div key={idx} className="flex items-start gap-1.5 pl-1">
              <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-slate-500" />
              <span>{renderInlineBold(trimmed.slice(2))}</span>
            </div>
          );
        }
        return <div key={idx}>{renderInlineBold(line)}</div>;
      })}
    </div>
  );
}

export default function AiAssistantDrawer({
  callSheetId,
  productionTitle,
  onApplyParsedData,
}) {
  const [open, setOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('chat');

  // Chat state
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content:
        'Hi! Ask me anything about this call sheet, cast call times, scenes, or switch to Scene Parser to turn plain text into a call sheet.',
    },
  ]);
  const [chatLoading, setChatLoading] = useState(false);
  const scrollRef = useRef(null);

  // Scene Parser state
  const [sceneText, setSceneText] = useState('');
  const [parsing, setParsing] = useState(false);
  const [parseError, setParseError] = useState('');
  const [parsedPreview, setParsedPreview] = useState(null);

  useEffect(() => {
    if (scrollRef.current && activeTab === 'chat') {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, open, activeTab]);

  const sendMessage = async (textToSend) => {
    const trimmed = (textToSend ?? input).trim();
    if (!trimmed || chatLoading) return;

    const userMsg = { role: 'user', content: trimmed };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setChatLoading(true);

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          history: messages,
          callSheetId,
        }),
      });
      const raw = await res.text();
      let data = {};
      try {
        data = raw ? JSON.parse(raw) : {};
      } catch {
        throw new Error('Server returned an invalid response. Is the backend running?');
      }
      if (!res.ok) throw new Error(data.error || 'AI request failed');

      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: data.reply },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: `Error: ${err.message}` },
      ]);
    } finally {
      setChatLoading(false);
    }
  };

  const handleParseScenes = async () => {
    if (!sceneText.trim() || parsing) return;
    setParseError('');
    setParsedPreview(null);
    setParsing(true);

    try {
      const res = await fetch('/api/ai/parse-callsheet', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: sceneText }),
      });
      const raw = await res.text();
      let data = {};
      try {
        data = raw ? JSON.parse(raw) : {};
      } catch {
        throw new Error('Server returned an invalid response. Is the backend running?');
      }
      if (!res.ok) throw new Error(data.error || 'AI parsing failed');
      setParsedPreview(data);
    } catch (err) {
      setParseError(err.message);
    } finally {
      setParsing(false);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-40">
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#141414] px-4 py-2.5 text-xs font-semibold text-white shadow-lg transition-all hover:bg-[#262626] active:scale-[0.98]"
        >
          <Sparkles className="h-4 w-4" />
          <span>SetCall AI</span>
        </button>
      ) : (
        <div className="flex h-[510px] w-[340px] flex-col overflow-hidden rounded-[22px] border border-slate-200/80 bg-white shadow-2xl sm:w-[400px]">
          {/* Header */}
          <div className="flex items-center justify-between bg-[#141414] px-4 py-3 text-white">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-slate-200" />
              <div>
                <p className="text-xs font-bold leading-tight">SetCall AI</p>
                <p className="text-[10.5px] leading-tight text-slate-300">
                  {productionTitle || 'Production Assistant'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="cursor-pointer rounded-full p-1 text-slate-300 hover:bg-white/10 hover:text-white"
              aria-label="Close AI assistant"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Tab Division */}
          <div className="border-b border-slate-100 bg-white px-3 py-2">
            <div className="grid grid-cols-2 gap-1 rounded-full bg-[#f1f3f5] p-1">
              <button
                type="button"
                onClick={() => setActiveTab('chat')}
                className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-full py-1.5 text-xs font-semibold transition-colors ${
                  activeTab === 'chat'
                    ? 'bg-[#141414] text-white shadow-2xs'
                    : 'text-slate-600 hover:text-[#141414]'
                }`}
              >
                <MessageSquare className="h-3.5 w-3.5" />
                <span>Chat</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('parser')}
                className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-full py-1.5 text-xs font-semibold transition-colors ${
                  activeTab === 'parser'
                    ? 'bg-[#141414] text-white shadow-2xs'
                    : 'text-slate-600 hover:text-[#141414]'
                }`}
              >
                <FileText className="h-3.5 w-3.5" />
                <span>Scene Parser</span>
              </button>
            </div>
          </div>

          {/* TAB 1: Chat */}
          {activeTab === 'chat' ? (
            <>
              <div
                ref={scrollRef}
                className="flex-1 space-y-3 overflow-y-auto bg-[#fafafa] p-4"
              >
                {messages.map((msg, idx) => (
                  <div
                    key={idx}
                    className={`flex ${
                      msg.role === 'user' ? 'justify-end' : 'justify-start'
                    }`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                        msg.role === 'user'
                          ? 'bg-[#141414] text-white'
                          : 'border border-slate-200/80 bg-white text-[#141414]'
                      }`}
                    >
                      <FormattedMessage
                        content={msg.content}
                        isUser={msg.role === 'user'}
                      />
                    </div>
                  </div>
                ))}
                {chatLoading && (
                  <div className="flex justify-start">
                    <div className="w-48 space-y-2 rounded-2xl border border-slate-200/80 bg-white p-3.5">
                      <SkeletonBox className="h-2.5 w-5/6 rounded-md" />
                      <SkeletonBox className="h-2.5 w-2/3 rounded-md" />
                    </div>
                  </div>
                )}
              </div>

              {messages.length <= 1 && (
                <div className="flex flex-wrap gap-1.5 border-t border-slate-100 bg-white px-3 py-2">
                  {QUICK_PROMPTS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => sendMessage(q)}
                      className="cursor-pointer rounded-full border border-slate-200 bg-[#fafafa] px-2.5 py-1 text-[10.5px] font-medium text-slate-700 hover:bg-slate-100"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              )}

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  sendMessage();
                }}
                className="flex items-center gap-2 border-t border-slate-100 bg-white p-3"
              >
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask about scenes, cast, call times..."
                  className="flex-1 rounded-full border border-slate-200 bg-[#fafafa] px-3.5 py-2 text-xs text-[#141414] placeholder:text-slate-400 focus:border-[#141414] focus:bg-white focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={!input.trim() || chatLoading}
                  className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#141414] text-white transition-colors hover:bg-[#262626] disabled:opacity-40"
                  aria-label="Send message"
                >
                  <Send className="h-3.5 w-3.5" />
                </button>
              </form>
            </>
          ) : (
            /* TAB 2: Scene Parser */
            <div className="flex flex-1 flex-col justify-between overflow-y-auto bg-[#fafafa] p-4">
              <div className="space-y-3">
                <div>
                  <p className="text-xs font-semibold text-[#141414]">
                    Paste a scene list as plain text
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    AI extracts shoot details, scenes, and cast call times to
                    pre-fill your call sheet.
                  </p>
                </div>

                <textarea
                  rows={5}
                  value={sceneText}
                  onChange={(e) => setSceneText(e.target.value)}
                  placeholder="e.g. Shoot for Midnight Express on 2026-12-16 at Fort Kochi. Call 06:00 AM. Scene 14: Ext. Pier 7:00 AM. Arjun as Ravi 6:30 AM..."
                  className="w-full resize-none rounded-2xl border border-slate-200 bg-white p-3 text-xs text-[#141414] placeholder:text-slate-400 focus:border-[#141414] focus:outline-none"
                />

                <button
                  type="button"
                  disabled={!sceneText.trim() || parsing}
                  onClick={handleParseScenes}
                  className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[#141414] py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#262626] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>{parsing ? 'Parsing...' : 'Parse Scene List'}</span>
                </button>

                {parsing && (
                  <div className="space-y-2 rounded-2xl border border-slate-200 bg-white p-3">
                    <SkeletonBox className="h-3.5 w-36 rounded-md" />
                    <SkeletonBox className="h-2.5 w-48 rounded-md" />
                    <SkeletonBox className="h-8 w-full rounded-full" />
                  </div>
                )}

                {parseError && (
                  <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-[11px] text-rose-700">
                    {parseError}
                  </div>
                )}

                {parsedPreview && (
                  <div className="space-y-2 rounded-2xl border border-slate-200 bg-white p-3 text-xs">
                    <p className="font-bold text-[#141414]">
                      {parsedPreview.productionTitle || 'Extracted Call Sheet'}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {parsedPreview.date || 'Date TBD'} &middot;{' '}
                      {parsedPreview.location || 'Location TBD'} &middot; Call{' '}
                      {parsedPreview.generalCallTime || '06:30'}
                    </p>
                    <p className="text-[11px] font-medium text-slate-700">
                      {parsedPreview.scenes?.length || 0} scene(s) &middot;{' '}
                      {parsedPreview.cast?.length || 0} cast &middot;{' '}
                      {parsedPreview.crew?.length || 0} crew detected
                    </p>

                    <button
                      type="button"
                      onClick={() => {
                        onApplyParsedData?.(parsedPreview);
                        setOpen(false);
                      }}
                      className="mt-1 w-full cursor-pointer rounded-full bg-[#141414] py-2 text-xs font-semibold text-white hover:bg-[#262626]"
                    >
                      Open in Call Sheet Form &rarr;
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
