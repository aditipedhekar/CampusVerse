import React, { useEffect, useRef, useState } from 'react';
import {
  Loader2,
  MapPin,
  Navigation,
  Send,
  Trash2,
  WifiOff,
  X,
} from 'lucide-react';
import {
  CampusLocation,
  OrbiMessage,
  RoutePreference,
  UserPreferences,
} from '../../types/campus';
import { CAMPUS_LOCATIONS } from '../../data/campusLocations';
import { TranslationStrings } from '../../data/translations';
import { sendOrbiMessage } from '../../services/orbiService';
import { OrbiMark } from '../icons/CampusIcon';

interface OrbiAssistantDrawerProps {
  open: boolean;
  initialPrompt?: string;
  prefs: UserPreferences;
  t: TranslationStrings;
  isOffline: boolean;
  onClose: () => void;
  onConsumeInitialPrompt: () => void;
  onSelectLocation: (loc: CampusLocation) => void;
  onStartRoute: (destLoc: CampusLocation, preference?: RoutePreference) => void;
}

const SUGGESTED_PROMPTS = [
  'Where is the Central Library?',
  'How do I reach the Placement Cell using a lift?',
  'Find the nearest washroom',
  'Where is the Examination Section?',
  'How do I reach the auditorium?',
  'What events are happening?',
];

export const OrbiAssistantDrawer: React.FC<OrbiAssistantDrawerProps> = ({
  open,
  initialPrompt,
  prefs,
  t,
  isOffline,
  onClose,
  onConsumeInitialPrompt,
  onSelectLocation,
  onStartRoute,
}) => {
  const [messages, setMessages] = useState<OrbiMessage[]>([
    {
      id: 'orbi-welcome',
      sender: 'orbi',
      text: t.orbi.welcome,
      timestamp: 'Now',
      mode: isOffline ? 'local_fallback' : 'gemini_live',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [statusNote, setStatusNote] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  // Keep welcome message synced when user switches interface language
  useEffect(() => {
    setMessages((prev) =>
      prev.map((m) =>
        m.id === 'orbi-welcome'
          ? { ...m, text: t.orbi.welcome, mode: isOffline ? 'local_fallback' : 'gemini_live' }
          : m
      )
    );
  }, [t.orbi.welcome, isOffline]);

  // Close drawer on Escape key
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const handleSend = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || loading) return;

    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMsg: OrbiMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: trimmed,
      timestamp: now,
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setLoading(true);
    setStatusNote(null);

    const result = await sendOrbiMessage(trimmed, nextHistory, prefs, isOffline);
    if (result.errorDetail) {
      setStatusNote(result.errorDetail);
    }

    const replyMsg: OrbiMessage = {
      id: `o-${Date.now()}`,
      sender: 'orbi',
      text: result.text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      mode: result.mode,
      suggestedLocationIds: result.suggestedLocationIds,
      suggestedRoute: result.suggestedRoute,
    };

    setMessages((prev) => [...prev, replyMsg]);
    setLoading(false);
  };

  useEffect(() => {
    if (open && initialPrompt) {
      handleSend(initialPrompt);
      onConsumeInitialPrompt();
    }
  }, [open, initialPrompt]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0B192C]/60 backdrop-blur-[2px] flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="ORBI Campus Assistant"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-[#FAF7F2] dark:bg-[#081220] h-full shadow-2xl border-l border-[#EAE2D3] dark:border-white/15 flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <header className="px-5 py-4 bg-[#0B192C] text-[#FAF7F2] border-b border-[#C5A059]/40 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#183A6D] border border-[#C5A059]/50 flex items-center justify-center shrink-0">
              <OrbiMark size={24} />
            </div>
            <div className="min-w-0">
              <h2 className="font-display font-semibold text-base leading-tight">ORBI</h2>
              <p className="text-[11px] text-[#EAE2D3]/75 truncate">
                {isOffline ? t.orbi.localMode : t.orbi.subtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => {
                setMessages([
                  {
                    id: `orbi-reset-${Date.now()}`,
                    sender: 'orbi',
                    text: t.orbi.welcome,
                    timestamp: 'Now',
                    mode: isOffline ? 'local_fallback' : 'gemini_live',
                  },
                ]);
                setStatusNote(null);
              }}
              aria-label="Clear conversation"
              className="min-w-[38px] min-h-[38px] rounded-lg hover:bg-white/10 flex items-center justify-center text-[#EAE2D3]"
            >
              <Trash2 size={16} />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close ORBI assistant"
              className="min-w-[38px] min-h-[38px] rounded-lg hover:bg-white/10 flex items-center justify-center text-[#EAE2D3]"
            >
              <X size={18} />
            </button>
          </div>
        </header>

        {/* Honest Connectivity / Mode Banner */}
        {(isOffline || statusNote) && (
          <div className="px-4 py-2.5 bg-[#EAE2D3]/70 dark:bg-[#152A47] border-b border-[#EAE2D3] dark:border-white/10 text-xs text-[#0B192C] dark:text-[#EAE2D3] flex items-center gap-2">
            <WifiOff size={14} className="text-[#9A6B32] dark:text-[#C5A059] shrink-0" />
            <span>{statusNote ?? t.orbi.offlineNotice}</span>
          </div>
        )}

        {/* Messages Thread */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          {messages.map((msg) => {
            const isUser = msg.sender === 'user';
            const linkedLocs = (msg.suggestedLocationIds ?? [])
              .map((id) => CAMPUS_LOCATIONS.find((l) => l.id === id))
              .filter((l): l is CampusLocation => Boolean(l));
            const routeTarget = msg.suggestedRoute
              ? CAMPUS_LOCATIONS.find((l) => l.id === msg.suggestedRoute?.toId)
              : undefined;

            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-line ${
                    isUser
                      ? 'bg-[#183A6D] text-[#FAF7F2] rounded-br-sm'
                      : 'bg-white dark:bg-[#0F2138] text-[#0B192C] dark:text-[#FAF7F2] border border-[#EAE2D3] dark:border-white/12 rounded-bl-sm'
                  }`}
                >
                  {msg.text}

                  {/* Actionable Wayfinding Shortcuts Returned by ORBI */}
                  {!isUser && (routeTarget?.mapNodeId || linkedLocs.length > 0) && (
                    <div className="mt-3 pt-3 border-t border-[#EAE2D3]/80 dark:border-white/10 flex flex-wrap gap-2">
                      {routeTarget && routeTarget.mapNodeId && (
                        <button
                          type="button"
                          onClick={() => {
                            onStartRoute(routeTarget, msg.suggestedRoute?.preference);
                            onClose();
                          }}
                          className="min-h-[34px] px-3 py-1.5 rounded-lg bg-[#0B192C] hover:bg-[#183A6D] dark:bg-[#C5A059] dark:text-[#0B192C] text-[#FAF7F2] text-xs font-semibold flex items-center gap-1.5 transition-colors"
                        >
                          <Navigation size={12} />
                          <span>
                            Start Route to {routeTarget.roomCode ?? routeTarget.name}
                          </span>
                        </button>
                      )}
                      {linkedLocs.map((loc) => (
                        <button
                          key={loc.id}
                          type="button"
                          onClick={() => {
                            onSelectLocation(loc);
                            onClose();
                          }}
                          className="min-h-[34px] px-3 py-1.5 rounded-lg bg-[#FAF7F2] dark:bg-white/10 border border-[#EAE2D3] dark:border-white/15 text-xs font-medium flex items-center gap-1 hover:border-[#183A6D]"
                        >
                          <MapPin size={12} />
                          <span className="truncate max-w-[160px]">{loc.name}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <span className="text-[10px] text-[#2B303A]/60 dark:text-[#EAE2D3]/55 mt-1 px-1 tabular-nums">
                  {msg.timestamp}
                  {!isUser && msg.mode && (
                    <>
                      {' · '}
                      {msg.mode === 'gemini_live' ? t.orbi.liveMode : t.orbi.localMode}
                    </>
                  )}
                </span>
              </div>
            );
          })}

          {loading && (
            <div className="flex items-center gap-2 text-xs text-[#2B303A]/75 dark:text-[#EAE2D3]/75 px-1">
              <Loader2 size={15} className="animate-spin text-[#183A6D] dark:text-[#C5A059]" />
              <span>ORBI is checking verified campus records…</span>
            </div>
          )}

          {/* Quick Suggested Prompts */}
          {messages.length <= 2 && !loading && (
            <div className="pt-2 space-y-2">
              <p className="text-xs font-medium text-[#2B303A]/70 dark:text-[#EAE2D3]/70">
                Suggested Questions
              </p>
              <div className="flex flex-wrap gap-2">
                {SUGGESTED_PROMPTS.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => handleSend(p)}
                    className="min-h-[36px] px-3 py-1.5 rounded-xl bg-white dark:bg-[#0F2138] border border-[#EAE2D3] dark:border-white/12 hover:border-[#183A6D] text-xs text-left transition-colors"
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input Composer */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend(input);
          }}
          className="p-4 border-t border-[#EAE2D3] dark:border-white/10 bg-white dark:bg-[#0F2138] flex items-center gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t.orbi.placeholder}
            aria-label="Ask ORBI a question"
            className="flex-1 min-h-[44px] px-4 py-2 rounded-xl bg-[#FAF7F2] dark:bg-[#081220] border border-[#EAE2D3] dark:border-white/15 text-sm"
          />
          <button
            type="submit"
            disabled={!input.trim() || loading}
            aria-label="Send message to ORBI"
            className="min-w-[44px] min-h-[44px] rounded-xl bg-[#0B192C] hover:bg-[#183A6D] disabled:opacity-45 dark:bg-[#C5A059] dark:text-[#0B192C] text-[#FAF7F2] flex items-center justify-center transition-colors"
          >
            <Send size={17} />
          </button>
        </form>
      </div>
    </div>
  );
};
