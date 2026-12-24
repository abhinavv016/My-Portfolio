import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import QRCode from "qrcode";
import { Check, Copy, Download, Mail, QrCode, Share2, X } from "lucide-react";
import { FaLinkedin, FaTwitter } from "react-icons/fa";

interface ShareModalProps {
  open: boolean;
  onClose: () => void;
}

const PORTFOLIO_CANONICAL_URL = "https://abhinavv.xyz";

const ShareModal = ({ open, onClose }: ShareModalProps) => {
  const [mode, setMode] = useState<"current" | "home">("current");
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const [copied, setCopied] = useState(false);

  const currentHref =
    typeof window !== "undefined" ? window.location.href : PORTFOLIO_CANONICAL_URL;
  const targetUrl = mode === "current" ? currentHref : PORTFOLIO_CANONICAL_URL;

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    QRCode.toDataURL(targetUrl, {
      width: 240,
      margin: 2,
      color: {
        dark: "#202124",
        light: "#ffffff",
      },
    })
      .then((url) => {
        if (!cancelled) setQrDataUrl(url);
      })
      .catch(() => {
        if (!cancelled) setQrDataUrl("");
      });
    return () => {
      cancelled = true;
    };
  }, [open, targetUrl]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(targetUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard denial
    }
  };

  const handleNativeShare = async () => {
    if (!navigator.share) return;
    try {
      await navigator.share({
        title: "Abhinav Chaurasia – Developer Portfolio",
        text: "Check out Abhinav's Google Search-themed developer portfolio",
        url: targetUrl,
      });
    } catch {
      // User cancelled share sheet
    }
  };

  const supportsNativeShare =
    typeof navigator !== "undefined" && typeof navigator.share === "function";

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.18 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md max-h-[90dvh] overflow-y-auto bg-white dark:bg-[#202124] border border-[#dadce0] dark:border-[#3c4043] rounded-2xl shadow-2xl"
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#dadce0] dark:border-[#3c4043]">
              <div className="flex items-center gap-2 text-[16px] font-medium text-[#202124] dark:text-white">
                <QrCode className="w-5 h-5 text-[#1a73e8] dark:text-[#8ab4f8]" />
                <span>Share Portfolio</span>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close share modal"
                className="p-1.5 rounded-full text-[#5f6368] dark:text-[#9aa0a6] hover:bg-[#f1f3f4] dark:hover:bg-[#3c4043] transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              {/* Toggle current URL vs canonical domain */}
              <div className="grid grid-cols-2 gap-1.5 p-1 rounded-full bg-[#f1f3f4] dark:bg-[#303134] text-[13px]">
                <button
                  type="button"
                  onClick={() => setMode("current")}
                  className={`py-1.5 rounded-full font-medium transition ${
                    mode === "current"
                      ? "bg-white dark:bg-[#202124] text-[#202124] dark:text-white shadow-xs"
                      : "text-[#5f6368] dark:text-[#9aa0a6]"
                  }`}
                >
                  Current Page
                </button>
                <button
                  type="button"
                  onClick={() => setMode("home")}
                  className={`py-1.5 rounded-full font-medium transition ${
                    mode === "home"
                      ? "bg-white dark:bg-[#202124] text-[#202124] dark:text-white shadow-xs"
                      : "text-[#5f6368] dark:text-[#9aa0a6]"
                  }`}
                >
                  abhinavv.xyz
                </button>
              </div>

              {/* QR Code card */}
              <div className="flex flex-col items-center justify-center rounded-2xl border border-[#dadce0] dark:border-[#3c4043] bg-[#f8f9fa] dark:bg-[#28292c] p-4 sm:p-5">
                {qrDataUrl ? (
                  <div className="p-2.5 sm:p-3 bg-white rounded-xl shadow-xs">
                    <img
                      src={qrDataUrl}
                      alt={`QR code for ${targetUrl}`}
                      className="w-40 h-40 sm:w-48 sm:h-48 block"
                    />
                  </div>
                ) : (
                  <div className="w-40 h-40 sm:w-48 sm:h-48 rounded-xl bg-white/60 dark:bg-[#303134] animate-pulse" />
                )}
                <p className="mt-3 text-[12px] text-[#5f6368] dark:text-[#9aa0a6] text-center">
                  Scan with any camera to open on mobile
                </p>
              </div>

              {/* Copy URL bar */}
              <div className="flex items-center gap-2 rounded-xl border border-[#dadce0] dark:border-[#3c4043] px-3 py-2 bg-[#f8f9fa] dark:bg-[#303134]">
                <span className="flex-1 truncate text-[13px] text-[#3c4043] dark:text-[#e8eaed]">
                  {targetUrl}
                </span>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1a73e8] hover:bg-[#1557b0] text-white text-[12px] font-medium shrink-0 transition"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5" /> Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" /> Copy
                    </>
                  )}
                </button>
              </div>

              {/* Download QR + Quick share links */}
              <div className="flex items-center justify-between gap-2 pt-1 flex-wrap">
                {qrDataUrl && (
                  <a
                    href={qrDataUrl}
                    download="abhinav-portfolio-qr.png"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#dadce0] dark:border-[#5f6368] text-[13px] font-medium text-[#3c4043] dark:text-[#e8eaed] hover:bg-[#f1f3f4] dark:hover:bg-[#3c4043] transition"
                  >
                    <Download className="w-3.5 h-3.5" /> Download QR
                  </a>
                )}

                <div className="flex items-center gap-2 ml-auto">
                  <a
                    href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(
                      "Check out Abhinav Chaurasia's developer portfolio"
                    )}&url=${encodeURIComponent(targetUrl)}`}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="Share on X"
                    title="Share on X"
                    className="p-2 rounded-full border border-[#dadce0] dark:border-[#5f6368] text-[#1DA1F2] hover:bg-[#f1f3f4] dark:hover:bg-[#3c4043] transition"
                  >
                    <FaTwitter className="w-4 h-4" />
                  </a>
                  <a
                    href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(
                      targetUrl
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="Share on LinkedIn"
                    title="Share on LinkedIn"
                    className="p-2 rounded-full border border-[#dadce0] dark:border-[#5f6368] text-[#0A66C2] hover:bg-[#f1f3f4] dark:hover:bg-[#3c4043] transition"
                  >
                    <FaLinkedin className="w-4 h-4" />
                  </a>
                  <a
                    href={`mailto:?subject=${encodeURIComponent(
                      "Abhinav Chaurasia – Portfolio"
                    )}&body=${encodeURIComponent(targetUrl)}`}
                    aria-label="Share via Email"
                    title="Share via Email"
                    className="p-2 rounded-full border border-[#dadce0] dark:border-[#5f6368] text-[#EA4335] hover:bg-[#f1f3f4] dark:hover:bg-[#3c4043] transition"
                  >
                    <Mail className="w-4 h-4" />
                  </a>
                  {supportsNativeShare && (
                    <button
                      type="button"
                      onClick={handleNativeShare}
                      aria-label="System share"
                      title="Share via device"
                      className="p-2 rounded-full border border-[#dadce0] dark:border-[#5f6368] text-[#3c4043] dark:text-[#e8eaed] hover:bg-[#f1f3f4] dark:hover:bg-[#3c4043] transition"
                    >
                      <Share2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ShareModal;
