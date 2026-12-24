import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { AnimatePresence, motion } from "framer-motion";
import {
  ExternalLink,
  FileText,
  FolderGit2,
  Mail,
} from "lucide-react";
import { FaGithub, FaLinkedin } from "react-icons/fa";
import { SOCIAL_LINKS } from "../mock";
import ProfileLogo from "./ProfileLogo";

interface AppItem {
  label: string;
  subtitle?: string;
  href: string;
  external?: boolean;
  download?: boolean;
  color: string;
  icon?: React.ReactNode;
  customNode?: React.ReactNode;
}

const APP_ITEMS: AppItem[] = [
  {
    label: "IntervueX",
    href: "https://intervuex.abhinavv.xyz",
    external: true,
    color: "#00C8F8",
    customNode: (
      <img src="/intervuex.png" alt="IntervueX" className="w-10 h-10 rounded-xl object-cover shadow-xs" />
    ),
  },
  {
    label: "Reviewboxd",
    href: "https://reviewboxd.abhinavv.xyz",
    external: true,
    color: "#111",
    customNode: (
      <img src="/reviewboxd.png" alt="Reviewboxd" className="w-10 h-10 rounded-xl object-cover shadow-xs" />
    ),
  },
  {
    label: "VaultX",
    href: "https://github.com/abhinavv016/VaultX",
    external: true,
    color: "#14191e",
    customNode: (
      <img src="/vaultx.png" alt="VaultX" className="w-10 h-10 rounded-xl object-cover shadow-xs" />
    ),
  },
  {
    label: "ThinkX",
    href: "https://github.com/abhinavv016/ThinkX",
    external: true,
    color: "#0f1419",
    customNode: (
      <img src="/thinkx.png" alt="ThinkX" className="w-10 h-10 rounded-xl object-cover shadow-xs" />
    ),
  },
  {
    label: "LeetCode",
    href: "/profiles/leetcode",
    color: "#262626",
    customNode: <ProfileLogo id="leetcode" size="lg" />,
  },
  {
    label: "CodeChef",
    href: "/profiles/codechef",
    color: "#5B4638",
    customNode: <ProfileLogo id="codechef" size="lg" />,
  },
  {
    label: "Codeforces",
    href: "/profiles/codeforces",
    color: "#1F8ACB",
    customNode: <ProfileLogo id="codeforces" size="lg" />,
  },
  {
    label: "GitHub",
    href: SOCIAL_LINKS.github,
    external: true,
    color: "#24292F",
    icon: <FaGithub className="w-5 h-5" />,
  },
  {
    label: "LinkedIn",
    href: SOCIAL_LINKS.linkedin,
    external: true,
    color: "#0A66C2",
    icon: <FaLinkedin className="w-5 h-5" />,
  },
  {
    label: "Resume",
    href: "/Resume.pdf",
    download: true,
    color: "#4285F4",
    icon: <FileText className="w-5 h-5" />,
  },
];

const AppsMenu = () => {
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
        aria-label="Abhinav Apps"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className={`p-2 rounded-full transition-colors ${
          open
            ? "bg-[#e8eaed] dark:bg-[#3c4043]"
            : "hover:bg-[#f1f3f4] dark:hover:bg-[#3c4043]"
        }`}
      >
        <img src="/icon.png" alt="Apps" className="w-6 h-6 object-contain" />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -6 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 mt-2 w-[300px] max-w-[calc(100vw-1.5rem)] rounded-2xl bg-[#e9eef6] dark:bg-[#28292c] p-2 sm:p-2.5 shadow-[0_8px_24px_rgba(0,0,0,0.18)] border border-[#dadce0] dark:border-[#3c4043] z-50"
          >
            <div className="bg-white dark:bg-[#1f1f21] rounded-xl p-2 sm:p-3 grid grid-cols-3 gap-1 sm:gap-1.5">
              {APP_ITEMS.map((item) => {
                const tile = (
                  <div className="flex flex-col items-center gap-1.5 p-2.5 rounded-xl hover:bg-[#e8f0fe] dark:hover:bg-[#303134] transition-colors text-center">
                    {item.customNode ?? (
                      <span
                        className="w-10 h-10 rounded-full flex items-center justify-center text-white shadow-xs"
                        style={{ backgroundColor: item.color }}
                      >
                        {item.icon}
                      </span>
                    )}
                    <span className="text-[12px] font-medium text-[#202124] dark:text-[#e8eaed] leading-tight flex items-center gap-0.5">
                      {item.label}
                      {item.external && (
                        <ExternalLink className="w-2.5 h-2.5 opacity-60 shrink-0" />
                      )}
                    </span>
                  </div>
                );

                if (item.external || item.download) {
                  return (
                    <a
                      key={item.label}
                      href={item.href}
                      download={item.download ? "Abhinav_Chaurasia_Resume.pdf" : undefined}
                      target={item.download ? undefined : "_blank"}
                      rel="noreferrer"
                      onClick={() => setOpen(false)}
                    >
                      {tile}
                    </a>
                  );
                }

                return (
                  <Link key={item.label} to={item.href} onClick={() => setOpen(false)}>
                    {tile}
                  </Link>
                );
              })}
            </div>

            <div className="mt-2 flex items-center justify-between px-2 py-1 text-[12px]">
              <Link
                to="/search?tab=projects&q=abhinav"
                onClick={() => setOpen(false)}
                className="inline-flex items-center gap-1 text-[#1a73e8] dark:text-[#8ab4f8] hover:underline font-medium"
              >
                <FolderGit2 className="w-3.5 h-3.5" /> All projects
              </Link>
              <Link
                to="/search?tab=contact&q=abhinav"
                onClick={() => setOpen(false)}
                className="inline-flex items-center gap-1 text-[#1a73e8] dark:text-[#8ab4f8] hover:underline font-medium"
              >
                <Mail className="w-3.5 h-3.5" /> Contact
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AppsMenu;
