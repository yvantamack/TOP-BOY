import { useCallback, useState } from "react";
import { MotionConfig, motion } from "motion/react";
import { ArrowUpRight, FileText, Mail, Phone } from "lucide-react";
import {
  SupportedLanguage,
  VoiceOptionId,
  YVAN_PROFILE,
} from "./data/yvanProfile";
import { useTopBoyLive } from "./hooks/useTopBoyLive";
import { VoiceStudio } from "./components/VoiceStudio";
import { CvModal } from "./components/CvModal";

const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const;

export default function App() {
  const [selectedLanguage, setSelectedLanguage] = useState<SupportedLanguage>("en");
  const [selectedVoice, setSelectedVoice] = useState<VoiceOptionId>("Charon");
  const [isCvModalOpen, setIsCvModalOpen] = useState(false);

  const {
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
  } = useTopBoyLive();

  const handleSelectLanguage = useCallback(
    (lang: SupportedLanguage) => {
      setSelectedLanguage(lang);
      if (status === "connected") {
        switchLanguageMidSession(lang);
      }
    },
    [status, switchLanguageMidSession],
  );

  const handleStartCall = useCallback(
    (initialPrompt?: string) => {
      connect(selectedLanguage, selectedVoice, initialPrompt);
    },
    [connect, selectedLanguage, selectedVoice],
  );

  const askTopBoyAbout = useCallback(
    (prompt: string) => {
      const studioEl = document.getElementById("voice-studio");
      if (studioEl) {
        studioEl.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      if (status === "connected") {
        sendTextPrompt(prompt);
      } else if (status !== "connecting") {
        connect(selectedLanguage, selectedVoice, prompt);
      }
    },
    [connect, selectedLanguage, selectedVoice, sendTextPrompt, status],
  );

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#FBF9F5] text-[#181715]">
        <header className="sticky top-0 z-40 border-b border-[#E4DEC9] bg-[#FBF9F5]/95 backdrop-blur-xs">
          <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-8 px-6 py-4 sm:px-10">
            <a
              href="#top"
              className="font-serif text-xl font-medium tracking-tight text-[#181715] whitespace-nowrap shrink-0"
            >
              Yvan Ntamack
            </a>

            <nav
              aria-label="Primary Navigation"
              className="hidden md:flex items-center gap-7 text-sm font-medium text-[#5A544C]"
            >
              <a
                href="#voice-studio"
                className="transition-colors duration-150 hover:text-[#181715] whitespace-nowrap shrink-0"
              >
                Voice Studio
              </a>
              <a
                href="#experience"
                className="transition-colors duration-150 hover:text-[#181715] whitespace-nowrap shrink-0"
              >
                Experience
              </a>
              <a
                href="#impact-cup"
                className="transition-colors duration-150 hover:text-[#181715] whitespace-nowrap shrink-0"
              >
                Impact Cup
              </a>
              <a
                href="#education"
                className="transition-colors duration-150 hover:text-[#181715] whitespace-nowrap shrink-0"
              >
                Education
              </a>
            </nav>

            <div className="flex items-center shrink-0">
              <button
                type="button"
                onClick={() => setIsCvModalOpen(true)}
                className="rounded-lg border border-[#D4CCB8] bg-[#F3EFE6] px-4 py-2 text-xs font-medium text-[#181715] transition-colors duration-150 hover:bg-[#EAE3D4] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#1E3A5F]"
              >
                View CV
              </button>
            </div>
          </div>
        </header>

        <main id="top" className="mx-auto max-w-[1280px] px-6 sm:px-10">
          <section className="py-12 lg:py-16">
            <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
                className="flex flex-col justify-between lg:col-span-6"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#6B655D]">
                    <span>{YVAN_PROFILE.title}</span>
                    <span aria-hidden="true">·</span>
                    <span>{YVAN_PROFILE.location}</span>
                    <span aria-hidden="true">·</span>
                    <span>ESCE Paris &amp; IRIC</span>
                  </div>

                  <h1 className="mt-5 font-serif text-[clamp(2.5rem,4.1vw,4.1rem)] font-medium leading-[1.06] tracking-[-0.02em] text-[#181715] [text-wrap:balance]">
                    Diplomatic rigor meets international business engineering.
                  </h1>

                  <p className="mt-6 max-w-xl text-base leading-[1.7] text-[#4A453F]">
                    {YVAN_PROFILE.summary}
                  </p>

                  <p className="mt-4 max-w-xl text-sm leading-[1.65] text-[#6B655D]">
                    Meet <strong className="font-medium text-[#181715]">TOP BOY</strong> — Yvan&apos;s
                    real-time Gemini 4 Live executive voice ambassador. Speak naturally in
                    English, French, Spanish, Portuguese, or Korean to explore his commercial
                    track record and partnership leadership.
                  </p>
                </div>

                <div className="mt-10 border-t border-[#E4DEC9] pt-7">
                  <div className="flex flex-wrap items-center gap-4">
                    <button
                      type="button"
                      onClick={() => {
                        if (status === "idle" || status === "error") {
                          handleStartCall();
                        } else {
                          document
                            .getElementById("voice-studio")
                            ?.scrollIntoView({ behavior: "smooth", block: "center" });
                        }
                      }}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#1E3A5F] px-6 py-2.5 text-sm font-medium text-[#FBF9F5] transition-colors duration-150 hover:bg-[#162C49] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#1E3A5F]"
                    >
                      <Phone className="h-4 w-4" />
                      <span>
                        {status === "connected" ? "Briefing Active" : "Talk to TOP BOY"}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setIsCvModalOpen(true)}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#D4CCB8] bg-transparent px-5 py-2.5 text-sm font-medium text-[#181715] transition-colors duration-150 hover:bg-[#F3EFE6] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#1E3A5F]"
                    >
                      <FileText className="h-4 w-4 text-[#5A544C]" />
                      <span>Curriculum Vitae</span>
                    </button>
                  </div>

                  <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#5A544C]">
                    <a
                      href={`mailto:${YVAN_PROFILE.email}`}
                      className="inline-flex items-center gap-1.5 transition-colors hover:text-[#181715]"
                    >
                      <Mail className="h-3.5 w-3.5" />
                      <span>{YVAN_PROFILE.email}</span>
                    </a>
                    <span aria-hidden="true">·</span>
                    <a
                      href={`tel:${YVAN_PROFILE.phone.replace(/\s+/g, "")}`}
                      className="font-mono tabular-nums transition-colors hover:text-[#181715]"
                    >
                      {YVAN_PROFILE.phone}
                    </a>
                    <span aria-hidden="true">·</span>
                    <a
                      href={YVAN_PROFILE.linkedinUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 transition-colors hover:text-[#181715]"
                    >
                      <span>LinkedIn</span>
                      <ArrowUpRight className="h-3 w-3" />
                    </a>
                  </div>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.08, ease: EASE_OUT_EXPO }}
                className="lg:col-span-6"
              >
                <VoiceStudio
                  selectedLanguage={selectedLanguage}
                  onSelectLanguage={handleSelectLanguage}
                  selectedVoice={selectedVoice}
                  onSelectVoice={setSelectedVoice}
                  status={status}
                  isSpeaking={isSpeaking}
                  isMuted={isMuted}
                  errorMessage={errorMessage}
                  transcript={transcript}
                  audioLevel={audioLevel}
                  onStartCall={handleStartCall}
                  onEndCall={disconnect}
                  onToggleMute={toggleMute}
                  onSendText={(txt) => sendTextPrompt(txt)}
                  onClearTranscript={clearTranscript}
                />
              </motion.div>
            </div>
          </section>

          <section
            aria-label="Key Career Metrics"
            className="border-y border-[#E4DEC9] py-8"
          >
            <div className="grid grid-cols-2 gap-8 md:grid-cols-4 md:gap-0 md:divide-x md:divide-[#E4DEC9]">
              {YVAN_PROFILE.metrics.map((metric, idx) => (
                <div
                  key={metric.label}
                  className={`${idx > 0 ? "md:pl-8" : ""} ${idx < 3 ? "md:pr-8" : ""}`}
                >
                  <p className="font-mono text-2xl font-medium tracking-tight text-[#181715] tabular-nums sm:text-3xl">
                    {metric.value}
                  </p>
                  <p className="mt-1.5 text-sm font-medium text-[#181715]">{metric.label}</p>
                  <p className="mt-0.5 text-xs text-[#6B655D]">{metric.detail}</p>
                </div>
              ))}
            </div>
          </section>

          <section id="experience" className="py-16 lg:py-20">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
              <div className="lg:col-span-4">
                <p className="text-xs font-medium text-[#6B655D]">01. Executive Trajectory</p>
                <h2 className="mt-2 font-serif text-3xl font-medium tracking-tight text-[#181715] [text-wrap:balance]">
                  International Business &amp; Diplomacy
                </h2>
                <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#5A544C]">
                  From bilateral ministerial missions in Yaoundé to international market
                  prioritization and pre-sales strategy in Paris.
                </p>
              </div>

              <div className="divide-y divide-[#E4DEC9] border-t border-b border-[#E4DEC9] lg:col-span-8">
                {YVAN_PROFILE.experiences.map((exp) => (
                  <article key={exp.organization} className="py-8 first:pt-6 last:pb-6">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="font-serif text-2xl font-medium text-[#181715]">
                        {exp.organization}
                      </h3>
                      <span className="font-mono text-xs text-[#6B655D] tabular-nums">
                        {exp.period}
                      </span>
                    </div>

                    <div className="mt-1.5 flex flex-wrap items-center gap-2 text-sm text-[#5A544C]">
                      <span className="font-medium text-[#1E3A5F]">{exp.role}</span>
                      <span aria-hidden="true">·</span>
                      <span>{exp.location}</span>
                    </div>

                    <ul className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2 sm:gap-x-8">
                      {exp.highlights.map((item) => (
                        <li
                          key={item}
                          className="text-sm leading-relaxed text-[#3F3B36]"
                        >
                          {item}
                        </li>
                      ))}
                    </ul>

                    <div className="mt-5">
                      <button
                        type="button"
                        onClick={() =>
                          askTopBoyAbout(
                            `Please brief me on Yvan's role and key achievements as ${exp.role} at ${exp.organization}.`,
                          )
                        }
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1E3A5F] underline-offset-4 transition-colors hover:underline"
                      >
                        <span>Ask TOP BOY about this role</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </section>

          <section id="impact-cup" className="pb-16 lg:pb-20">
            <div className="rounded-xl border border-[#E2DCC9] bg-[#F3EFE6] p-8 sm:p-10 lg:p-12">
              <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
                <div className="lg:col-span-5">
                  <p className="text-xs font-medium text-[#6B655D]">02. Featured Initiative</p>
                  <h2 className="mt-2 font-serif text-3xl font-medium tracking-tight text-[#181715] [text-wrap:balance]">
                    {YVAN_PROFILE.featuredProject.name}
                  </h2>
                  <p className="mt-2 text-sm font-medium text-[#1E3A5F]">
                    {YVAN_PROFILE.featuredProject.role}
                  </p>
                  <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-[#5A544C] font-mono tabular-nums">
                    <span>{YVAN_PROFILE.featuredProject.budget}</span>
                    <span aria-hidden="true">·</span>
                    <span>{YVAN_PROFILE.featuredProject.revenue}</span>
                  </div>

                  <div className="mt-7">
                    <button
                      type="button"
                      onClick={() =>
                        askTopBoyAbout(
                          "Give me a sharp commercial breakdown of the Impact Cup project, sponsor closing, volunteer leadership, and +15% ROI.",
                        )
                      }
                      className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#181715] px-5 py-2.5 text-xs font-medium text-[#FBF9F5] transition-colors duration-150 hover:bg-[#2F2C28] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#1E3A5F]"
                    >
                      <span>Hear TOP BOY&apos;s Case Briefing</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:col-span-7">
                  {YVAN_PROFILE.featuredProject.highlights.map((detail, idx) => (
                    <div
                      key={detail}
                      className="border-t border-[#DCD4C1] pt-4"
                    >
                      <span className="font-mono text-xs text-[#6B655D] tabular-nums">
                        0{idx + 1}
                      </span>
                      <p className="mt-2 text-sm leading-relaxed text-[#2D2A26]">{detail}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          <section id="education" className="border-t border-[#E4DEC9] py-16 lg:py-20">
            <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <p className="text-xs font-medium text-[#6B655D]">03. Academic Foundation</p>
                <h2 className="mt-2 font-serif text-3xl font-medium tracking-tight text-[#181715]">
                  Degrees &amp; Institutions
                </h2>

                <div className="mt-8 divide-y divide-[#E4DEC9] border-y border-[#E4DEC9]">
                  {YVAN_PROFILE.education.map((edu) => (
                    <div key={edu.institution} className="py-6">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h3 className="font-serif text-xl font-medium text-[#181715]">
                          {edu.institution}
                        </h3>
                        <span className="font-mono text-xs text-[#6B655D] tabular-nums">
                          {edu.period}
                        </span>
                      </div>
                      <p className="mt-1.5 text-sm font-medium text-[#1E3A5F]">{edu.degree}</p>
                      <p className="mt-1 text-xs text-[#6B655D]">{edu.location}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-6">
                <p className="text-xs font-medium text-[#6B655D]">04. Capabilities</p>
                <h2 className="mt-2 font-serif text-3xl font-medium tracking-tight text-[#181715]">
                  Competencies &amp; Toolkit
                </h2>

                <div className="mt-8 space-y-6 border-y border-[#E4DEC9] py-6">
                  <div>
                    <h3 className="text-xs font-medium text-[#6B655D]">Core Competencies</h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#181715]">
                      {YVAN_PROFILE.competencies.join(" · ")}
                    </p>
                  </div>

                  <div className="border-t border-[#E4DEC9] pt-5">
                    <h3 className="text-xs font-medium text-[#6B655D]">
                      Candidate Languages (CV) &amp; TOP BOY Ambassador Languages
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#181715]">
                      Yvan: {YVAN_PROFILE.yvanLanguages.join(" · ")}
                    </p>
                    <p className="mt-1 text-xs text-[#5A544C]">
                      TOP BOY Voice Studio: English · Français · Español · Português · 한국어
                    </p>
                  </div>

                  <div className="border-t border-[#E4DEC9] pt-5">
                    <h3 className="text-xs font-medium text-[#6B655D]">Digital &amp; AI Suite</h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#181715]">
                      {YVAN_PROFILE.tools.join(" · ")}
                    </p>
                  </div>

                  <div className="border-t border-[#E4DEC9] pt-5">
                    <h3 className="text-xs font-medium text-[#6B655D]">Personal Interests</h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#181715]">
                      {YVAN_PROFILE.interests.join(" · ")}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </main>

        <footer className="border-t border-[#E4DEC9] py-10">
          <div className="mx-auto flex max-w-[1280px] flex-col items-start justify-between gap-4 px-6 text-xs text-[#6B655D] sm:flex-row sm:items-center sm:px-10">
            <div>
              <span className="font-medium text-[#181715]">{YVAN_PROFILE.fullName}</span>
              <span className="mx-2" aria-hidden="true">·</span>
              <span>{YVAN_PROFILE.title}</span>
              <span className="mx-2" aria-hidden="true">·</span>
              <span>{YVAN_PROFILE.location}</span>
            </div>

            <div className="flex flex-wrap items-center gap-5">
              <a
                href={`mailto:${YVAN_PROFILE.email}`}
                className="transition-colors hover:text-[#181715]"
              >
                {YVAN_PROFILE.email}
              </a>
              <a
                href={YVAN_PROFILE.linkedinUrl}
                target="_blank"
                rel="noreferrer"
                className="transition-colors hover:text-[#181715]"
              >
                LinkedIn
              </a>
              <button
                type="button"
                onClick={() => setIsCvModalOpen(true)}
                className="transition-colors hover:text-[#181715]"
              >
                Curriculum Vitae (PDF)
              </button>
            </div>
          </div>
        </footer>

        <CvModal
          isOpen={isCvModalOpen}
          onClose={() => setIsCvModalOpen(false)}
          pdfUrl={YVAN_PROFILE.cvPdfPath}
        />
      </div>
    </MotionConfig>
  );
}
