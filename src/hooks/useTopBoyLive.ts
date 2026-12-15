import { useCallback, useEffect, useRef, useState } from "react";
import { LANGUAGES, SupportedLanguage, VoiceOptionId } from "../data/yvanProfile";

export type LiveConnectionStatus = "idle" | "connecting" | "connected" | "error";

export interface TranscriptEntry {
  id: string;
  speaker: "user" | "assistant";
  text: string;
}

function float32ToBase64Pcm16(float32: Float32Array): string {
  const int16 = new Int16Array(float32.length);
  for (let i = 0; i < float32.length; i++) {
    const clamped = Math.max(-1, Math.min(1, float32[i]));
    int16[i] = clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff;
  }
  const bytes = new Uint8Array(int16.buffer);
  let binary = "";
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

function base64Pcm16ToFloat32(base64: string): Float32Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  const int16 = new Int16Array(bytes.buffer);
  const float32 = new Float32Array(int16.length);
  for (let i = 0; i < int16.length; i++) {
    float32[i] = int16[i] / 32768;
  }
  return float32;
}

export function useTopBoyLive() {
  const [status, setStatus] = useState<LiveConnectionStatus>("idle");
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [transcript, setTranscript] = useState<TranscriptEntry[]>([]);
  const [audioLevel, setAudioLevel] = useState(0);

  const wsRef = useRef<WebSocket | null>(null);
  const inputCtxRef = useRef<AudioContext | null>(null);
  const outputCtxRef = useRef<AudioContext | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const outputAnalyserRef = useRef<AnalyserNode | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const activeSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const isMutedRef = useRef(false);
  const statusRef = useRef<LiveConnectionStatus>("idle");
  const pendingPromptRef = useRef<string | null>(null);
  const rafRef = useRef<number | null>(null);
  const inputLevelRef = useRef(0);

  useEffect(() => {
    isMutedRef.current = isMuted;
  }, [isMuted]);

  useEffect(() => {
    statusRef.current = status;
  }, [status]);

  const stopPlaybackQueue = useCallback(() => {
    for (const src of activeSourcesRef.current) {
      try {
        src.stop();
      } catch {
        // Ignore already stopped sources
      }
    }
    activeSourcesRef.current.clear();
    nextStartTimeRef.current = 0;
    setIsSpeaking(false);
  }, []);

  const cleanupResources = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }

    stopPlaybackQueue();

    if (processorRef.current) {
      processorRef.current.onaudioprocess = null;
      try {
        processorRef.current.disconnect();
      } catch {
        // Ignore disconnect errors
      }
      processorRef.current = null;
    }

    if (mediaStreamRef.current) {
      for (const track of mediaStreamRef.current.getTracks()) {
        track.stop();
      }
      mediaStreamRef.current = null;
    }

    if (inputCtxRef.current) {
      inputCtxRef.current.close().catch(() => {});
      inputCtxRef.current = null;
    }

    if (outputCtxRef.current) {
      outputCtxRef.current.close().catch(() => {});
      outputCtxRef.current = null;
    }

    outputAnalyserRef.current = null;

    if (wsRef.current) {
      const ws = wsRef.current;
      wsRef.current = null;
      if (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING) {
        ws.close();
      }
    }

    inputLevelRef.current = 0;
    setAudioLevel(0);
    setIsSpeaking(false);
  }, [stopPlaybackQueue]);

  useEffect(() => {
    return () => {
      cleanupResources();
    };
  }, [cleanupResources]);

  const appendTranscript = useCallback((speaker: "user" | "assistant", chunk: string) => {
    if (!chunk) return;
    setTranscript((prev) => {
      const last = prev[prev.length - 1];
      if (last && last.speaker === speaker) {
        const updated = [...prev];
        updated[updated.length - 1] = {
          ...last,
          text: last.text + chunk,
        };
        return updated;
      }
      return [
        ...prev,
        {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          speaker,
          text: chunk,
        },
      ];
    });
  }, []);

  const scheduleAudioPlayback = useCallback((base64Audio: string) => {
    const outputCtx = outputCtxRef.current;
    const analyser = outputAnalyserRef.current;
    if (!outputCtx || !analyser) return;

    if (outputCtx.state === "suspended") {
      outputCtx.resume().catch(() => {});
    }

    const float32 = base64Pcm16ToFloat32(base64Audio);
    const buffer = outputCtx.createBuffer(1, float32.length, 24000);
    buffer.getChannelData(0).set(float32);

    const source = outputCtx.createBufferSource();
    source.buffer = buffer;
    source.connect(analyser);

    const now = outputCtx.currentTime;
    if (nextStartTimeRef.current < now) {
      nextStartTimeRef.current = now + 0.02;
    }

    const startTime = nextStartTimeRef.current;
    nextStartTimeRef.current = startTime + buffer.duration;

    activeSourcesRef.current.add(source);
    setIsSpeaking(true);

    source.onended = () => {
      activeSourcesRef.current.delete(source);
      if (activeSourcesRef.current.size === 0) {
        setIsSpeaking(false);
      }
    };

    source.start(startTime);
  }, []);

  const startLevelMeter = useCallback(() => {
    const frequencyData = new Uint8Array(64);
    const tick = () => {
      let outLevel = 0;
      const analyser = outputAnalyserRef.current;
      if (analyser && activeSourcesRef.current.size > 0) {
        analyser.getByteFrequencyData(frequencyData);
        let sum = 0;
        for (let i = 0; i < 24; i++) {
          sum += frequencyData[i];
        }
        outLevel = sum / (24 * 255);
      }

      const combined = Math.min(1, Math.max(outLevel * 1.4, inputLevelRef.current * 2.2));
      setAudioLevel((prev) => prev * 0.65 + combined * 0.35);
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
  }, []);

  const connect = useCallback(
    async (language: SupportedLanguage, voice: VoiceOptionId, initialPrompt?: string) => {
      cleanupResources();
      setErrorMessage(null);
      setStatus("connecting");
      setIsMuted(false);
      isMutedRef.current = false;

      const langConfig = LANGUAGES.find((l) => l.code === language) ?? LANGUAGES[0];
      pendingPromptRef.current = initialPrompt ?? langConfig.greetingHint;

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: {
            channelCount: 1,
            sampleRate: 16000,
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true,
          },
        });
        mediaStreamRef.current = stream;

        const inputCtx = new AudioContext({ sampleRate: 16000 });
        const outputCtx = new AudioContext({ sampleRate: 24000 });
        inputCtxRef.current = inputCtx;
        outputCtxRef.current = outputCtx;

        const analyser = outputCtx.createAnalyser();
        analyser.fftSize = 128;
        analyser.connect(outputCtx.destination);
        outputAnalyserRef.current = analyser;

        const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
        const wsUrl = `${protocol}//${window.location.host}/live?lang=${encodeURIComponent(language)}&voice=${encodeURIComponent(voice)}`;
        const ws = new WebSocket(wsUrl);
        wsRef.current = ws;

        ws.onmessage = (event) => {
          const msg = JSON.parse(event.data) as {
            type?: string;
            audio?: string;
            text?: string;
            message?: string;
          };

          if (msg.type === "ready") {
            setStatus("connected");
            statusRef.current = "connected";
            startLevelMeter();

            const source = inputCtx.createMediaStreamSource(stream);
            const processor = inputCtx.createScriptProcessor(4096, 1, 1);
            const silentGain = inputCtx.createGain();
            silentGain.gain.value = 0;

            processor.onaudioprocess = (e) => {
              const channel = e.inputBuffer.getChannelData(0);
              if (isMutedRef.current || statusRef.current !== "connected") {
                inputLevelRef.current = 0;
                return;
              }
              let sumSq = 0;
              for (let i = 0; i < channel.length; i++) {
                sumSq += channel[i] * channel[i];
              }
              inputLevelRef.current = Math.sqrt(sumSq / channel.length);

              if (ws.readyState === WebSocket.OPEN) {
                ws.send(
                  JSON.stringify({
                    type: "audio",
                    audio: float32ToBase64Pcm16(channel),
                  }),
                );
              }
            };

            source.connect(processor);
            processor.connect(silentGain);
            silentGain.connect(inputCtx.destination);
            processorRef.current = processor;

            if (pendingPromptRef.current && ws.readyState === WebSocket.OPEN) {
              ws.send(JSON.stringify({ type: "text", text: pendingPromptRef.current }));
              pendingPromptRef.current = null;
            }
          } else if (msg.type === "audio" && msg.audio) {
            scheduleAudioPlayback(msg.audio);
          } else if (msg.type === "input_transcript" && msg.text) {
            appendTranscript("user", msg.text);
          } else if (msg.type === "output_transcript" && msg.text) {
            appendTranscript("assistant", msg.text);
          } else if (msg.type === "interrupted") {
            stopPlaybackQueue();
          } else if (msg.type === "error") {
            setErrorMessage(msg.message ?? "Live connection encountered an error.");
            setStatus("error");
            cleanupResources();
          } else if (msg.type === "closed") {
            if (statusRef.current === "connected" || statusRef.current === "connecting") {
              setStatus("idle");
              cleanupResources();
            }
          }
        };

        ws.onerror = () => {
          setErrorMessage("Unable to establish WebSocket audio connection.");
          setStatus("error");
          cleanupResources();
        };

        ws.onclose = () => {
          if (statusRef.current === "connected" || statusRef.current === "connecting") {
            setStatus("idle");
            cleanupResources();
          }
        };
      } catch (err) {
        const msg =
          err instanceof Error && err.name === "NotAllowedError"
            ? "Microphone access is required for real-time voice briefings. Please allow microphone permissions and try again."
            : err instanceof Error
              ? err.message
              : "Could not start voice session.";
        setErrorMessage(msg);
        setStatus("error");
        cleanupResources();
      }
    },
    [appendTranscript, cleanupResources, scheduleAudioPlayback, startLevelMeter, stopPlaybackQueue],
  );

  const disconnect = useCallback(() => {
    setStatus("idle");
    cleanupResources();
  }, [cleanupResources]);

  const sendTextPrompt = useCallback((text: string, addToTranscript = true) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const ws = wsRef.current;
    if (ws && ws.readyState === WebSocket.OPEN && statusRef.current === "connected") {
      if (addToTranscript) {
        setTranscript((prev) => [
          ...prev,
          {
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            speaker: "user",
            text: trimmed,
          },
        ]);
      }
      ws.send(JSON.stringify({ type: "text", text: trimmed }));
    }
  }, []);

  const switchLanguageMidSession = useCallback(
    (language: SupportedLanguage) => {
      const ws = wsRef.current;
      const langConfig = LANGUAGES.find((l) => l.code === language);
      if (ws && ws.readyState === WebSocket.OPEN && statusRef.current === "connected" && langConfig) {
        ws.send(
          JSON.stringify({
            type: "set_language",
            language,
            text: `Please continue our executive briefing in ${langConfig.englishName} (${langConfig.nativeName}) with a concise acknowledgement.`,
          }),
        );
      }
    },
    [],
  );

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => !prev);
  }, []);

  const clearTranscript = useCallback(() => {
    setTranscript([]);
  }, []);

  return {
    status,
    isSpeaking,
    isMuted,
    errorMessage,
    transcript,
    audioLevel,
    connect,
    disconnect,
    sendTextPrompt,
    switchLanguageMidSession,
    toggleMute,
    clearTranscript,
  };
}
