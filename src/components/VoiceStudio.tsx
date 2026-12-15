import { FormEvent, useEffect, useRef, useState } from "react";
import { ArrowUpRight, Mic, MicOff, Phone, PhoneOff, Send } from "lucide-react";
import {
  LANGUAGES,
  SupportedLanguage,
  VOICE_OPTIONS,
  VoiceOptionId,
} from "../data/yvanProfile";
import { LiveConnectionStatus, TranscriptEntry } from "../hooks/useTopBoyLive";
import { AcousticVisualizer } from "./AcousticVisualizer";

interface VoiceStudioProps {
  selectedLanguage: SupportedLanguage;
  onSelectLanguage: (lang: SupportedLanguage) => void;
  selectedVoice: VoiceOptionId;
  onSelectVoice: (voice: VoiceOptionId) => void;
  status: LiveConnectionStatus;
  isSpeaking: boolean;
  isMuted: boolean;
  errorMessage: string | null;
  transcript: TranscriptEntry[];
  audioLevel: number;
  onStartCall: (initialPrompt?: string) => void;
  onEndCall: () => void;
  onToggleMute: () => void;
  onSendText: (text: string) => void;
  onClearTranscript: () => void;
}

export function VoiceStudio({
  selectedLanguage,
  onSelectLanguage,
  selectedVoice,
  onSelectVoice,
  status,
  isSpeaking,
  isMuted,
  errorMessage,
  transcript,
  audioLevel,
  onStartCall,
  onEndCall,
  onToggleMute,
  onSendText,
  onClearTranscript,
}: VoiceStudioProps) {
  const [questionInput, setQuestionInput] = useState("");
  const transcriptBoxRef = useRef<HTMLDivElement | null>(null);

  const langConfig = LANGUAGES.find((l) => l.code === selectedLanguage) ?? LANGUAGES[0];
  const isConnected = status === "connected";
  const isConnecting = status === "connecting";

  useEffect(() => {
    const el = transcriptBoxRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [transcript]);

  const handleSubmitText = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = questionInput.trim();
    if (!trimmed) return;
    if (isConnected) {
      onSendText(trimmed);
    } else if (!isConnecting) {
      onStartCall(trimmed);
    }
    setQuestionInput("");
  };

  const handleTopicClick = (prompt: string) => {
    if (isConnected) {
      onSendText(prompt);
    } else if (!isConnecting) {
      onStartCall(prompt);
    }
  };

  const statusText = isConnecting
    ? langConfig.ui.connecting
    : isConnected
      ? isSpeaking
        ? langConfig.ui.speaking
        : langConfig.ui.listening
      : langConfig.ui.idleHint;

  return (
    <section
      id="voice-studio"
      aria-label="TOP BOY Voice Studio"
      className="flex h-full flex-col justify-between rounded-xl border border-[#E2DCC9] bg-[#F5F1E8] p-6 sm:p-7"
    >
      <div>
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5">
          <div>
            <p className="text-xs font-medium tracking-[0.06em] text-[#6B655D]">
              Voice Ambassador · Gemini 4 Live
            </p>
            <h2 className="mt-0.5 font-serif text-2xl font-medium tracking-tight text-[#181715]">
              TOP BOY
            </h2>
          </div>

          <div className="flex items-center gap-1 rounded-lg bg-[#EAE4D6] p-1">
            {LANGUAGES.map((lang) => {
              const active = lang.code === selectedLanguage;
              return (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => onSelectLanguage(lang.code)}
                  className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#1E3A5F] ${
                    active
                      ? "bg-[#FBF9F5] text-[#181715] shadow-xs"
                      : "text-[#5A544C] hover:text-[#181715]"
                  }`}
                  title={lang.nativeName}
                >
                  {lang.shortLabel}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 text-xs text-[#6B655D]">
          <span>
            Active Language: <strong className="font-medium text-[#181715]">{langConfig.nativeName}</strong>
          </span>

          <div className="flex items-center gap-2">
            <label htmlFor="top-boy-voice-select" className="text-[#6B655D]">
              Male Tone:
            </label>
            <select
              id="top-boy-voice-select"
              value={selectedVoice}
              disabled={isConnected || isConnecting}
              onChange={(e) => onSelectVoice(e.target.value as VoiceOptionId)}
              className="rounded-md border border-[#D8D0BE] bg-[#FBF9F5] px-2.5 py-1 text-xs font-medium text-[#181715] transition-colors focus-visible:outline-2 focus-visible:outline-[#1E3A5F] disabled:opacity-60"
            >
              {VOICE_OPTIONS.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.label} — {v.register}
                </option>
              ))}
            </select>
          </div>
        </div>

        <AcousticVisualizer
          status={status}
          isSpeaking={isSpeaking}
          isMuted={isMuted}
          audioLevel={audioLevel}
        />

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            {isConnected || isConnecting ? (
              <button
                type="button"
                onClick={onEndCall}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#181715] px-5 py-2.5 text-xs font-medium text-[#FBF9F5] transition-colors duration-150 hover:bg-[#2F2C28] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#1E3A5F]"
              >
                <PhoneOff className="h-3.5 w-3.5" />
                <span>{langConfig.ui.endCall}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onStartCall()}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#1E3A5F] px-5 py-2.5 text-xs font-medium text-[#FBF9F5] transition-colors duration-150 hover:bg-[#162C49] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#1E3A5F]"
              >
                <Phone className="h-3.5 w-3.5" />
                <span>{langConfig.ui.startCall}</span>
              </button>
            )}

            {isConnected && (
              <button
                type="button"
                onClick={onToggleMute}
                aria-label={isMuted ? langConfig.ui.unmuteMic : langConfig.ui.muteMic}
                className={`inline-flex min-h-[42px] items-center gap-2 rounded-lg border px-4 py-2.5 text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#1E3A5F] ${
                  isMuted
                    ? "border-[#9F2D2D]/30 bg-[#9F2D2D]/10 text-[#7F1D1D]"
                    : "border-[#D8D0BE] bg-[#FBF9F5] text-[#181715] hover:bg-[#EAE4D6]"
                }`}
              >
                {isMuted ? <MicOff className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />}
                <span>{isMuted ? langConfig.ui.unmuteMic : langConfig.ui.muteMic}</span>
              </button>
            )}
          </div>

          <p className="text-xs text-[#5A544C]">{statusText}</p>
        </div>

        {errorMessage && (
          <div
            role="alert"
            className="mt-4 rounded-lg border border-[#9F2D2D]/25 bg-[#9F2D2D]/8 px-3.5 py-2.5 text-xs text-[#7F1D1D]"
          >
            {errorMessage}
          </div>
        )}
      </div>

      <div className="mt-6 border-t border-[#E4DEC9] pt-5">
        <div className="mb-2.5 flex items-center justify-between">
          <span className="text-xs font-medium text-[#6B655D]">
            {langConfig.ui.suggestedTopics}
          </span>
        </div>

        <div className="divide-y divide-[#E4DEC9] border-y border-[#E4DEC9]">
          {langConfig.prompts.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => handleTopicClick(item.prompt)}
              disabled={isConnecting}
              className="group flex w-full items-center justify-between gap-3 py-2.5 text-left text-xs font-medium text-[#181715] transition-colors duration-150 hover:text-[#1E3A5F] disabled:opacity-50"
            >
              <span className="truncate">{item.label}</span>
              <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#6B655D] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#1E3A5F]" />
            </button>
          ))}
        </div>

        <div className="mt-4">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-medium text-[#6B655D]">
              {langConfig.ui.transcriptHeading}
            </span>
            {transcript.length > 0 && (
              <button
                type="button"
                onClick={onClearTranscript}
                className="text-xs text-[#6B655D] underline-offset-4 hover:text-[#181715] hover:underline"
              >
                Clear
              </button>
            )}
          </div>

          <div
            ref={transcriptBoxRef}
            className="h-28 overflow-y-auto rounded-lg border border-[#E4DEC9] bg-[#FBF9F5] p-3 text-xs leading-relaxed"
          >
            {transcript.length === 0 ? (
              <p className="text-[#7A746B]">{langConfig.ui.emptyTranscript}</p>
            ) : (
              <div className="space-y-2.5">
                {transcript.map((entry) => (
                  <div key={entry.id}>
                    <span className="mr-2 font-medium text-[#1E3A5F]">
                      {entry.speaker === "assistant" ? "TOP BOY:" : "You:"}
                    </span>
                    <span className="text-[#181715]">{entry.text}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <form onSubmit={handleSubmitText} className="mt-3 flex items-center gap-2">
            <input
              type="text"
              value={questionInput}
              onChange={(e) => setQuestionInput(e.target.value)}
              placeholder={langConfig.ui.askPlaceholder}
              className="min-h-[40px] flex-1 rounded-lg border border-[#D8D0BE] bg-[#FBF9F5] px-3.5 py-2 text-xs text-[#181715] placeholder:text-[#8A837A] focus:border-[#1E3A5F] focus:outline-none"
            />
            <button
              type="submit"
              disabled={!questionInput.trim() || isConnecting}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#D8D0BE] bg-[#FBF9F5] px-4 py-2 text-xs font-medium text-[#181715] transition-colors duration-150 hover:bg-[#EAE4D6] disabled:opacity-45 whitespace-nowrap shrink-0"
            >
              <Send className="h-3.5 w-3.5" />
              <span>{langConfig.ui.sendText}</span>
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
