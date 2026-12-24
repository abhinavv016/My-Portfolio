import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { AnimatePresence, motion } from "framer-motion";
import { FileText, Mail, MapPin, Sparkles } from "lucide-react";
import { PROFILE } from "../mock";
import MyProfileImage from "/MyProfileImage.png";

interface ProfileMenuProps {
  onOpenResume?: () => void;
}

const ProfileMenu = ({ onOpenResume }: ProfileMenuProps) => {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  return (
    <div className="relative" ref={wrapRef}>
      <button
        type="button"
        aria-label="Abhinav profile menu"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className="relative p-[2px] rounded-full bg-conic from-[#4285F4] via-[#EA4335] to-[#34A853] flex items-center justify-center cursor-pointer transition-transform hover:scale-105 active:scale-95"
      >
        <div className="bg-background rounded-full p-[3px]">
          <img
            src={MyProfileImage}
            alt="Abhinav's Profile"
            className="w-8 h-8 rounded-full object-cover"
          />
        </div>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -6 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 mt-2 w-[310px] max-w-[calc(100vw-1.5rem)] rounded-2xl bg-[#e9eef6] dark:bg-[#28292c] p-4 shadow-[0_8px_24px_rgba(0,0,0,0.18)] border border-[#dadce0] dark:border-[#3c4043] z-50 text-center"
          >
            <div className="text-[13px] font-medium text-[#444746] dark:text-[#c4c7c5] truncate">
              {PROFILE.email}
            </div>

            <div className="mt-3 flex flex-col items-center">
              <div className="p-[2px] rounded-full bg-conic from-[#4285F4] via-[#EA4335] to-[#34A853]">
                <div className="bg-[#e9eef6] dark:bg-[#28292c] rounded-full p-[3px]">
                  <img
                    src={MyProfileImage}
                    alt={PROFILE.name}
                    className="w-16 h-16 rounded-full object-cover"
                  />
                </div>
              </div>
              <div className="mt-2.5 text-[18px] font-medium text-[#202124] dark:text-white">
                Hi, I'm {PROFILE.name.split(" ")[0]}!
              </div>
              <div className="mt-0.5 text-[12px] text-[#5f6368] dark:text-[#9aa0a6] inline-flex items-center gap-1">
                <MapPin className="w-3 h-3" /> {PROFILE.location}
              </div>
              <span className="mt-2 inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-[#e6f4ea] text-[#137333] dark:bg-[#137333]/25 dark:text-[#81c995]">
                <Sparkles className="w-3 h-3" /> Open to SWE & Full-Stack roles
              </span>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2">
              {onOpenResume ? (
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    onOpenResume();
                  }}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-full bg-white dark:bg-[#1f1f21] hover:bg-[#f8f9fa] dark:hover:bg-[#303134] text-[#1a73e8] dark:text-[#8ab4f8] text-[13px] font-medium border border-[#dadce0] dark:border-[#3c4043] transition"
                >
                  <FileText className="w-3.5 h-3.5" /> View Resume
                </button>
              ) : (
                <a
                  href="/Resume.pdf"
                  download="Abhinav_Chaurasia_Resume.pdf"
                  onClick={() => setOpen(false)}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-full bg-white dark:bg-[#1f1f21] hover:bg-[#f8f9fa] dark:hover:bg-[#303134] text-[#1a73e8] dark:text-[#8ab4f8] text-[13px] font-medium border border-[#dadce0] dark:border-[#3c4043] transition"
                >
                  <FileText className="w-3.5 h-3.5" /> Resume
                </a>
              )}

              <Link
                to="/search?tab=contact&q=abhinav"
                onClick={() => setOpen(false)}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-full bg-[#1a73e8] hover:bg-[#1557b0] text-white text-[13px] font-medium transition"
              >
                <Mail className="w-3.5 h-3.5" /> Hire / Contact
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ProfileMenu;
