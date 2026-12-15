export type SupportedLanguage = "en" | "fr" | "es" | "pt" | "ko";

export type VoiceOptionId = "Charon" | "Fenrir" | "Puck";

export interface VoiceOption {
  id: VoiceOptionId;
  label: string;
  register: string;
}

export interface LanguageConfig {
  code: SupportedLanguage;
  shortLabel: string;
  nativeName: string;
  englishName: string;
  greetingHint: string;
  prompts: {
    label: string;
    prompt: string;
  }[];
  ui: {
    startCall: string;
    endCall: string;
    connecting: string;
    listening: string;
    speaking: string;
    idleHint: string;
    muteMic: string;
    unmuteMic: string;
    askPlaceholder: string;
    sendText: string;
    suggestedTopics: string;
    transcriptHeading: string;
    emptyTranscript: string;
  };
}

export const VOICE_OPTIONS: VoiceOption[] = [
  { id: "Charon", label: "Charon", register: "Executive · Deep & Composed" },
  { id: "Fenrir", label: "Fenrir", register: "Strategic · Warm & Assertive" },
  { id: "Puck", label: "Puck", register: "Dynamic · Crisp & Articulated" },
];

export const LANGUAGES: LanguageConfig[] = [
  {
    code: "en",
    shortLabel: "EN",
    nativeName: "English",
    englishName: "English",
    greetingHint: "Introduce yourself briefly as TOP BOY, Yvan Ntamack's executive voice ambassador, in English, and invite the visitor to ask about his international business engineering career.",
    prompts: [
      {
        label: "Executive pitch for Yvan",
        prompt: "Deliver a compelling 30-second executive pitch on why a global team should hire Yvan Raymond Ntamack.",
      },
      {
        label: "OMNES Éducation strategy & KPIs",
        prompt: "Walk me through Yvan's international business development work at OMNES Éducation in Paris.",
      },
      {
        label: "Impact Cup ROI & sponsorship",
        prompt: "Tell me about the Impact Cup project, how Yvan closed 5 sponsors, and the +15% ROI achieved.",
      },
      {
        label: "Diplomatic & institutional background",
        prompt: "How does Yvan's experience at the Ministry of External Relations and IRIC strengthen his commercial profile?",
      },
    ],
    ui: {
      startCall: "Start Voice Briefing",
      endCall: "End Briefing",
      connecting: "Connecting TOP BOY...",
      listening: "Listening — speak naturally in any of 5 languages",
      speaking: "TOP BOY is speaking",
      idleHint: "Select a language and start a live voice conversation with TOP BOY.",
      muteMic: "Mute Microphone",
      unmuteMic: "Unmute Microphone",
      askPlaceholder: "Or type a question for TOP BOY to answer aloud...",
      sendText: "Ask",
      suggestedTopics: "Briefing Topics",
      transcriptHeading: "Live Transcript",
      emptyTranscript: "Begin the briefing to see real-time multilingual dialogue here.",
    },
  },
  {
    code: "fr",
    shortLabel: "FR",
    nativeName: "Français",
    englishName: "French",
    greetingHint: "Présente-toi brièvement en français en tant que TOP BOY, l'ambassadeur vocal exécutif d'Yvan Ntamack, et invite l'interlocuteur à découvrir son parcours d'Ingénieur d'Affaires.",
    prompts: [
      {
        label: "Pitch exécutif d'Yvan",
        prompt: "Fais un pitch exécutif convaincant de 30 secondes expliquant la valeur ajoutée d'Yvan Raymond Ntamack.",
      },
      {
        label: "OMNES Éducation & avant-vente",
        prompt: "Détaille les missions d'Yvan chez OMNES Éducation à Paris en développement commercial international.",
      },
      {
        label: "Impact Cup : sponsors & ROI",
        prompt: "Explique comment Yvan a piloté le projet Impact Cup, signé 5 sponsors et généré +15 % de ROI.",
      },
      {
        label: "Diplomatie & Relations Internationales",
        prompt: "En quoi son passage au Ministère des Relations Extérieures et à l'IRIC distingue-t-il son profil commercial ?",
      },
    ],
    ui: {
      startCall: "Démarrer l'entretien vocal",
      endCall: "Terminer",
      connecting: "Connexion à TOP BOY...",
      listening: "À l'écoute — parlez naturellement dans l'une des 5 langues",
      speaking: "TOP BOY s'exprime",
      idleHint: "Choisissez une langue et lancez une conversation vocale en direct avec TOP BOY.",
      muteMic: "Couper le micro",
      unmuteMic: "Activer le micro",
      askPlaceholder: "Ou posez une question par écrit à TOP BOY...",
      sendText: "Envoyer",
      suggestedTopics: "Sujets d'entretien",
      transcriptHeading: "Transcription en direct",
      emptyTranscript: "Démarrez l'entretien pour afficher l'échange vocal en temps réel.",
    },
  },
  {
    code: "es",
    shortLabel: "ES",
    nativeName: "Español",
    englishName: "Spanish",
    greetingHint: "Preséntate brevemente en español como TOP BOY, el embajador de voz ejecutivo de Yvan Ntamack, e invita al visitante a conocer su trayectoria en desarrollo de negocios internacionales.",
    prompts: [
      {
        label: "Presentación ejecutiva de Yvan",
        prompt: "Presenta en 30 segundos por qué Yvan Raymond Ntamack es un perfil estratégico para desarrollo de negocios internacionales.",
      },
      {
        label: "Experiencia en OMNES Éducation",
        prompt: "Explícame el trabajo de Yvan en OMNES Éducation en París: estrategia internacional, alianzas y preventa.",
      },
      {
        label: "Proyecto Impact Cup y ROI",
        prompt: "Cuéntame cómo gestionó Yvan el torneo Impact Cup con 5 patrocinadores y un ROI de +15%.",
      },
      {
        label: "Trayectoria diplomática e institucional",
        prompt: "¿Cómo aporta su experiencia en el Ministerio de Relaciones Exteriores a su perfil de ingeniero de negocios?",
      },
    ],
    ui: {
      startCall: "Iniciar conversación",
      endCall: "Finalizar",
      connecting: "Conectando con TOP BOY...",
      listening: "Escuchando — hable con naturalidad en cualquiera de los 5 idiomas",
      speaking: "TOP BOY está hablando",
      idleHint: "Seleccione un idioma e inicie una conversación de voz en tiempo real con TOP BOY.",
      muteMic: "Silenciar micrófono",
      unmuteMic: "Activar micrófono",
      askPlaceholder: "O escriba una pregunta para que TOP BOY responda en voz alta...",
      sendText: "Preguntar",
      suggestedTopics: "Temas de consulta",
      transcriptHeading: "Transcripción en vivo",
      emptyTranscript: "Inicie la sesión para ver la transcripción en tiempo real.",
    },
  },
  {
    code: "pt",
    shortLabel: "PT",
    nativeName: "Português",
    englishName: "Portuguese",
    greetingHint: "Apresente-se brevemente em português como TOP BOY, o embaixador de voz executivo de Yvan Ntamack, e convide o visitante a explorar sua carreira internacional.",
    prompts: [
      {
        label: "Apresentação executiva de Yvan",
        prompt: "Faça um pitch executivo de 30 segundos sobre o valor estratégico de Yvan Raymond Ntamack.",
      },
      {
        label: "Atuação na OMNES Éducation",
        prompt: "Detalhe a atuação de Yvan na OMNES Éducation em Paris em desenvolvimento comercial internacional.",
      },
      {
        label: "Impact Cup e retorno sobre investimento",
        prompt: "Conte como Yvan liderou o projeto Impact Cup, fechando 5 patrocinadores e alcançando +15% de ROI.",
      },
      {
        label: "Base diplomática e negociação",
        prompt: "De que forma a experiência no Ministério das Relações Exteriores fortalece sua atuação comercial?",
      },
    ],
    ui: {
      startCall: "Iniciar conversa por voz",
      endCall: "Encerrar",
      connecting: "Conectando ao TOP BOY...",
      listening: "Ouvindo — fale naturalmente em qualquer um dos 5 idiomas",
      speaking: "TOP BOY está falando",
      idleHint: "Escolha um idioma e inicie uma conversa de voz ao vivo com TOP BOY.",
      muteMic: "Silenciar microfone",
      unmuteMic: "Ativar microfone",
      askPlaceholder: "Ou digite uma pergunta para o TOP BOY responder em voz alta...",
      sendText: "Enviar",
      suggestedTopics: "Tópicos sugeridos",
      transcriptHeading: "Transcrição ao vivo",
      emptyTranscript: "Inicie a conversa para acompanhar a transcrição em tempo real.",
    },
  },
  {
    code: "ko",
    shortLabel: "KO",
    nativeName: "한국어",
    englishName: "Korean",
    greetingHint: "자신을 Yvan Ntamack의 공식 비즈니스 보이스 앰배서더인 TOP BOY로 한국어로 간결하고 품격 있게 소개하고, Yvan의 글로벌 비즈니스 경력에 대해 질문하도록 안내하세요.",
    prompts: [
      {
        label: "Yvan 핵심 역량 브리핑",
        prompt: "Yvan Raymond Ntamack의 국제 비즈니스 개발 역량과 강점을 30초 내로 품격 있게 브리핑해 주세요.",
      },
      {
        label: "OMNES Éducation 성과",
        prompt: "파리 OMNES Éducation에서 Yvan이 수행한 국제 전략 수립 및 파트너십 개발 역할을 설명해 주세요.",
      },
      {
        label: "Impact Cup 프로젝트 ROI",
        prompt: "Yvan이 5개 스폰서를 유치하고 +15% ROI를 달성한 Impact Cup 프로젝트에 대해 알려주세요.",
      },
      {
        label: "외교부 및 국제관계 배경",
        prompt: "카메룬 외교부 및 IRIC 경력이 Yvan의 기업 영업과 협상력에 어떤 차별점을 주나요?",
      },
    ],
    ui: {
      startCall: "음성 브리핑 시작",
      endCall: "브리핑 종료",
      connecting: "TOP BOY 연결 중...",
      listening: "듣고 있습니다 — 5개 언어 중 편한 언어로 말씀하세요",
      speaking: "TOP BOY가 답변 중입니다",
      idleHint: "언어를 선택하고 TOP BOY와 실시간 음성 대화를 시작하세요.",
      muteMic: "마이크 끄기",
      unmuteMic: "마이크 켜기",
      askPlaceholder: "또는 TOP BOY에게 음성으로 답변받을 질문을 입력하세요...",
      sendText: "질문",
      suggestedTopics: "추천 질문",
      transcriptHeading: "실시간 대화 기록",
      emptyTranscript: "음성 브리핑을 시작하면 실시간 대화 내용이 여기에 표시됩니다.",
    },
  },
];

export const YVAN_PROFILE = {
  fullName: "Yvan Raymond Ntamack",
  title: "Ingénieur d'Affaires",
  subtitle: "International Business Development · Strategic Partnerships · Pre-Sales Engineering",
  location: "Ville d'Avray, France",
  phone: "+33 7 44 40 09 76",
  email: "yvantamack@icloud.com",
  linkedinUrl: "https://www.linkedin.com/in/yvan-raymond-ntamack",
  linkedinDisplay: "linkedin.com/in/yvan-raymond-ntamack",
  cvPdfPath: "/assets/aistudio/CV_Yvan_Raymond_NTAMACK_71b68ba7.pdf",
  summary:
    "Bridging diplomatic rigor with high-velocity commercial execution across Europe and Africa. Currently steering international business development and pre-sales strategy at OMNES Éducation in Paris while completing a Grande École Master in Business Engineering at ESCE.",
  metrics: [
    { value: "2", label: "Master's Degrees", detail: "ESCE Paris · IRIC Yaoundé" },
    { value: "+15%", label: "Impact Cup ROI", detail: "Reinvested in local sports" },
    { value: "94%", label: "Stakeholder Satisfaction", detail: "15 volunteers · City Hall compliant" },
    { value: "5", label: "Sponsors Closed", detail: "1M FCFA commercial revenue" },
  ],
  experiences: [
    {
      organization: "OMNES Éducation",
      role: "Chargé de Développement Commercial International",
      location: "Paris, France",
      period: "May 2025 – August 2027",
      highlights: [
        "Co-construction of international expansion strategy and prioritization of target markets.",
        "Market intelligence studies and competitive benchmarking to guide leadership decisions.",
        "Deployment of strategic action plans dedicated to international recruitment growth.",
        "Prospecting and development of international academic and financial partnerships.",
        "Preparation and leadership of partner meetings alongside bespoke pre-sales proposal engineering.",
        "Country-by-country KPI monitoring and strategic recommendations to executive management.",
      ],
    },
    {
      organization: "Ministère des Relations Extérieures",
      role: "Chargé de Relations Partenaires",
      location: "Yaoundé, Cameroon",
      period: "June 2018 – June 2019",
      highlights: [
        "Contribution to the ministry's bilateral and multilateral cooperation strategy.",
        "Country risk analyses and strategic policy briefs in preparation for diplomatic summits.",
        "Identification and qualification of high-value institutional partnership opportunities.",
        "Execution of partnership action plans and tracking of bilateral commitments.",
        "Organization and operational follow-up of official missions and foreign delegation meetings.",
        "Stakeholder mapping and structured management of institutional partner databases.",
      ],
    },
  ],
  featuredProject: {
    name: "Impact Cup — Local Sports Tournament",
    role: "Project Director & Commercial Lead",
    budget: "1.5M FCFA Budget",
    revenue: "1M FCFA Sponsor Revenue",
    highlights: [
      "Designed the master action plan and administered an operating budget of 1.5 million FCFA.",
      "Negotiated and closed 5 local corporate & SME sponsors, generating 1 million FCFA in direct revenue.",
      "Recruited and led a 15-person volunteer operations team while coordinating with City Hall for regulatory compliance and public safety.",
      "Measured post-event KPIs, achieving a 94% participant satisfaction score and a +15% net ROI reinvested into the local sports economy.",
    ],
  },
  education: [
    {
      institution: "École Supérieure du Commerce Extérieur (ESCE)",
      degree: "Master [Programme Grandes Écoles] — Ingénierie d'Affaires",
      location: "Paris, France",
      period: "September 2025 – August 2027",
    },
    {
      institution: "Institut des Relations Internationales du Cameroun (IRIC)",
      degree: "Master — Relations Internationales",
      location: "Yaoundé, Cameroon",
      period: "September 2020 – December 2022",
    },
  ],
  competencies: [
    "Strategic Planning",
    "Team Management",
    "Business Development",
    "Contract Negotiation",
  ],
  yvanLanguages: ["French (Native)", "English (B2)"],
  tools: ["Microsoft Office Suite", "Claude", "ChatGPT", "Skywork.ai"],
  interests: ["Travel", "Photography", "Sport"],
};
