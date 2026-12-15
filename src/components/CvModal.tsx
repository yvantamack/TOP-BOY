import { useEffect } from "react";
import { Download, X } from "lucide-react";

interface CvModalProps {
  isOpen: boolean;
  onClose: () => void;
  pdfUrl: string;
}

export function CvModal({ isOpen, onClose, pdfUrl }: CvModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#181715]/60 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Curriculum Vitae — Yvan Raymond Ntamack"
      onClick={onClose}
    >
      <div
        className="flex h-[88vh] w-full max-w-4xl flex-col overflow-hidden rounded-xl border border-[#DED7C6] bg-[#FBF9F5] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 border-b border-[#E4DEC9] px-6 py-4">
          <div>
            <h2 className="font-serif text-xl font-medium text-[#181715]">
              Curriculum Vitae — Yvan Raymond Ntamack
            </h2>
            <p className="text-xs text-[#6B655D]">
              Ingénieur d'Affaires · Ville d'Avray, France
            </p>
          </div>
          <div className="flex items-center gap-3">
            <a
              href={pdfUrl}
              download="CV_Yvan_Raymond_NTAMACK.pdf"
              className="inline-flex items-center gap-2 rounded-lg border border-[#D4CCB8] bg-[#F3EFE6] px-3.5 py-2 text-xs font-medium text-[#181715] transition-colors duration-150 hover:bg-[#EAE3D4] whitespace-nowrap shrink-0"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Download PDF</span>
            </a>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E4DEC9] text-[#181715] transition-colors duration-150 hover:bg-[#F3EFE6] focus-visible:outline-2 focus-visible:outline-[#1E3A5F]"
              aria-label="Close CV preview"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 bg-[#EAE5DA]">
          <iframe
            src={pdfUrl}
            title="Curriculum Vitae Yvan Raymond Ntamack"
            className="h-full w-full border-0"
          />
        </div>
      </div>
    </div>
  );
}
