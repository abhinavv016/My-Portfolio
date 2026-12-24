import { useEffect, useRef, useState } from "react";
import { Search, Mic, Camera, X, History } from "lucide-react";
import { useNavigate } from "react-router";
import { SEARCH_SUGGESTIONS } from "../mock";
import { motion, AnimatePresence } from "framer-motion";

const RECENT_KEY = "abhinav_recent_searches";

function loadRecentSearches(): string[] {
  try {
    const raw = localStorage.getItem(RECENT_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === "string").slice(0, 4) : [];
  } catch {
    return [];
  }
}

function saveRecentSearch(q: string): string[] {
  const next = [q, ...loadRecentSearches().filter((item) => item.toLowerCase() !== q.toLowerCase())].slice(0, 4);
  try {
    localStorage.setItem(RECENT_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
  return next;
}

interface SpeechRecognitionResultLike {
  [index: number]: { transcript?: string };
}

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: { results?: ArrayLike<SpeechRecognitionResultLike> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionInstance;

interface SearchBarProps {
  initialValue?: string;
  size?: "lg" | "md";
  showButtons?: boolean;
  autoFocus?: boolean;
}

const CURIOUS_QUERIES = [
  "abhinav projects",
  "abhinav leetcode",
  "abhinav skills",
  "abhinav intervuex project",
  "abhinav codeforces",
  "hire abhinav",
];

const SearchBar = ({
  initialValue = "",
  size = "lg",
  showButtons = false,
  autoFocus = false,
}: SearchBarProps) => {
  const [value, setValue] = useState(initialValue);
  const [focused, setFocused] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [listening, setListening] = useState(false);
  const [voiceNote, setVoiceNote] = useState<string | null>(null);
  const [recent, setRecent] = useState<string[]>(() => loadRecentSearches());
  const navigate = useNavigate();

  const wrapRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => setValue(initialValue), [initialValue]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setFocused(false);
        setActiveIndex(-1);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  // Global "/" shortcut to focus search bar when not already typing
  useEffect(() => {
    const onGlobalKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.isContentEditable;
      if (!isTyping && e.key === "/") {
        e.preventDefault();
        inputRef.current?.focus();
        setFocused(true);
      }
    };
    document.addEventListener("keydown", onGlobalKey);
    return () => document.removeEventListener("keydown", onGlobalKey);
  }, []);

  const submit = (q?: string) => {
    const query = (q ?? value).trim() || "abhinav";
    if (query.toLowerCase() !== "abhinav") {
      setRecent(saveRecentSearch(query));
    }
    navigate(`/search?q=${encodeURIComponent(query)}`);
    setFocused(false);
    setActiveIndex(-1);
    inputRef.current?.blur();
  };

  const removeRecent = (item: string) => {
    const next = recent.filter((r) => r !== item);
    setRecent(next);
    try {
      localStorage.setItem(RECENT_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
  };

  const feelingCurious = () => {
    const pick = CURIOUS_QUERIES[Math.floor(Math.random() * CURIOUS_QUERIES.length)];
    submit(pick);
  };

  const handleVoiceSearch = () => {
    const win = window as unknown as {
      SpeechRecognition?: SpeechRecognitionConstructor;
      webkitSpeechRecognition?: SpeechRecognitionConstructor;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRec) {
      setVoiceNote("Voice search requires a Chromium or Safari browser.");
      setTimeout(() => setVoiceNote(null), 2600);
      return;
    }

    const recognition = new SpeechRec();
    recognition.lang = "en-US";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    setListening(true);
    setVoiceNote("Listening...");

    recognition.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript || "";
      if (transcript) {
        setValue(transcript);
        submit(transcript);
      }
      setListening(false);
      setVoiceNote(null);
    };

    recognition.onerror = () => {
      setListening(false);
      setVoiceNote("Couldn't hear you. Try again.");
      setTimeout(() => setVoiceNote(null), 2200);
    };

    recognition.onend = () => {
      setListening(false);
    };

    recognition.start();
  };

  const matchingRecent = value
    ? recent.filter((r) => r.toLowerCase().includes(value.toLowerCase()))
    : recent;

  const suggestionPool = SEARCH_SUGGESTIONS.filter(
    (s) => !matchingRecent.some((r) => r.toLowerCase() === s.toLowerCase())
  );

  const filteredSuggestions = value
    ? suggestionPool.filter((s) => s.toLowerCase().includes(value.toLowerCase())).slice(0, 8 - matchingRecent.length)
    : suggestionPool.slice(0, 8 - matchingRecent.length);

  const dropdownItems = [
    ...matchingRecent.map((text) => ({ text, isRecent: true })),
    ...filteredSuggestions.map((text) => ({ text, isRecent: false })),
  ];

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!focused || dropdownItems.length === 0) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % dropdownItems.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) => (prev <= 0 ? dropdownItems.length - 1 : prev - 1));
    } else if (e.key === "Escape") {
      setFocused(false);
      setActiveIndex(-1);
    } else if (e.key === "Enter" && activeIndex >= 0 && dropdownItems[activeIndex]) {
      e.preventDefault();
      submit(dropdownItems[activeIndex].text);
    }
  };

  const heightCls = size === "lg" ? "h-12 md:h-14" : "h-11";

  return (
    <div className="w-full relative" ref={wrapRef}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
        className={`flex items-center w-full ${heightCls} px-3 sm:px-4 gap-2 sm:gap-3 border bg-white dark:bg-[#303134] border-[#dfe1e5] dark:border-transparent rounded-full transition-shadow ${
          focused
            ? "shadow-[0_1px_6px_rgba(32,33,36,0.28)] dark:shadow-[0_1px_6px_rgba(0,0,0,0.6)] border-transparent"
            : "hover:shadow-[0_1px_6px_rgba(32,33,36,0.18)] dark:hover:bg-[#3a3b3d]"
        }`}
        onClick={() => {
          setFocused(true);
          inputRef.current?.focus();
        }}
      >
        <Search className="w-5 h-5 text-[#9aa0a6] shrink-0" />
        <input
          ref={inputRef}
          autoFocus={autoFocus}
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            setActiveIndex(-1);
          }}
          onFocus={() => setFocused(true)}
          onKeyDown={handleKeyDown}
          placeholder="Search Abhinav..."
          className="flex-1 min-w-0 bg-transparent outline-none text-[16px] text-[#202124] dark:text-[#e8eaed] placeholder:text-[#80868b]"
        />

        {!focused && !value && (
          <kbd className="hidden sm:inline-flex items-center px-1.5 py-0.5 text-[11px] font-mono text-[#70757a] dark:text-[#9aa0a6] border border-[#dadce0] dark:border-[#5f6368] rounded">
            /
          </kbd>
        )}

        {value && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setValue("");
              setActiveIndex(-1);
              inputRef.current?.focus();
            }}
            className="text-[#70757a] hover:text-[#202124] dark:hover:text-white"
            aria-label="Clear"
          >
            <X className="w-5 h-5" />
          </button>
        )}
        {value && <span className="w-px h-6 bg-[#dfe1e5] dark:bg-[#5f6368]" />}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            handleVoiceSearch();
          }}
          aria-label="Voice search"
          title="Voice search"
          className={`transition-colors ${
            listening
              ? "text-[#EA4335] animate-pulse"
              : "text-[#4285F4] hover:text-[#1a73e8]"
          }`}
        >
          <Mic className="w-5 h-5" />
        </button>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setFocused(false);
            navigate("/search?tab=projects&q=abhinav+projects");
          }}
          aria-label="Browse visual projects"
          title="Browse projects"
          className="text-[#4285F4] hover:text-[#1a73e8] transition-colors"
        >
          <Camera className="w-5 h-5" />
        </button>
      </form>

      <AnimatePresence>
        {voiceNote && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            className="absolute right-4 mt-1.5 px-3 py-1 rounded-full bg-[#202124] dark:bg-[#e8eaed] text-white dark:text-[#202124] text-[12px] shadow-md z-40"
          >
            {voiceNote}
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {focused && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.15 }}
            className="absolute z-30 left-0 right-0 mt-1 bg-white dark:bg-[#303134] border border-transparent rounded-2xl shadow-[0_4px_6px_rgba(32,33,36,0.28)] overflow-hidden"
          >
            <ul className="py-2">
              {dropdownItems.map(({ text, isRecent }, idx) => (
                <li
                  key={text}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => submit(text)}
                  className={`px-4 py-2 flex items-center justify-between gap-3 cursor-pointer text-[15px] ${
                    idx === activeIndex
                      ? "bg-[#f1f3f4] dark:bg-[#3c4043]"
                      : "hover:bg-[#f1f3f4] dark:hover:bg-[#3c4043]"
                  } ${
                    isRecent
                      ? "text-[#7e57c2] dark:text-[#c58af9]"
                      : "text-[#202124] dark:text-[#e8eaed]"
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {isRecent ? (
                      <History className="w-4 h-4 shrink-0 text-[#9aa0a6]" />
                    ) : (
                      <Search className="w-4 h-4 shrink-0 text-[#9aa0a6]" />
                    )}
                    <span className="truncate">{text}</span>
                  </div>
                  {isRecent && (
                    <button
                      type="button"
                      aria-label={`Remove ${text} from recent searches`}
                      onClick={(e) => {
                        e.stopPropagation();
                        removeRecent(text);
                      }}
                      className="text-[12px] text-[#70757a] dark:text-[#9aa0a6] hover:text-[#202124] dark:hover:text-white px-1.5"
                    >
                      Remove
                    </button>
                  )}
                </li>
              ))}
            </ul>
            {showButtons && (
              <div className="flex justify-center gap-3 py-3 border-t border-[#ecedef] dark:border-[#3c4043]">
                <button
                  type="button"
                  onClick={() => submit()}
                  className="text-[14px] bg-[#f8f9fa] dark:bg-[#303134] hover:border-[#dadce0] dark:hover:border-[#5f6368] border border-transparent text-[#3c4043] dark:text-[#e8eaed] px-4 py-2 rounded"
                >
                  Abhinav Search
                </button>
                <button
                  type="button"
                  onClick={feelingCurious}
                  className="text-[14px] bg-[#f8f9fa] dark:bg-[#303134] hover:border-[#dadce0] dark:hover:border-[#5f6368] border border-transparent text-[#3c4043] dark:text-[#e8eaed] px-4 py-2 rounded"
                >
                  I'm Feeling Curious
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default SearchBar;