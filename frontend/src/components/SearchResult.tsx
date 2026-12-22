import React from "react";
import { motion } from "framer-motion";
import { MoreVertical, ExternalLink } from "lucide-react";
import { FaGithub } from "react-icons/fa";

interface Sitelink {
  label: React.ReactNode;
  url: string;
  download?: boolean;
  onClick?: () => void;
}

interface SearchResultProps {
  breadcrumb: string;
  domain?: string;
  title: string;
  description: string;
  onTitleClick?: () => void;
  externalUrl?: string;
  githubUrl?: string;
  date?: string;
  faviconLetter?: string;
  faviconColor?: string;
  faviconNode?: React.ReactNode;
  delay?: number;
  sitelinks?: Sitelink[];
  tags?: string[];
  onTagClick?: (tag: string) => void;
}

const SearchResult: React.FC<SearchResultProps> = ({
  breadcrumb,
  domain = "abhinavv.xyz",
  title,
  description,
  onTitleClick,
  externalUrl,
  githubUrl,
  date,
  faviconLetter,
  faviconColor = "#4285F4",
  faviconNode,
  delay = 0,
  sitelinks = [],
  tags = [],
  onTagClick,
}) => {

  const handleClick = (e: React.MouseEvent) => {
    if (onTitleClick) {
      e.preventDefault();
      onTitleClick();
    }
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay }}
      className="max-w-[652px] group mb-8"
    >
      {/* Top Section: Favicon and Domain Info */}
      <div className="flex items-start gap-3 mb-1">
        {faviconNode ? (
          <div className="shrink-0 mt-1">{faviconNode}</div>
        ) : (
          <div
            className="shrink-0 w-7 h-7 rounded-full flex items-center justify-center text-white text-[12px] font-semibold mt-1"
            style={{ backgroundColor: faviconColor }}
            aria-hidden="true"
          >
            {(faviconLetter || domain.charAt(0)).toUpperCase()}
          </div>
        )}

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 text-[12px] text-[#4d5156] dark:text-[#bdc1c6] leading-tight">
            <span className="truncate">{domain}</span>
          </div>
          <div className="text-[12px] text-[#4d5156] dark:text-[#9aa0a6] truncate">
            {breadcrumb}
          </div>
        </div>

        {/* More Options (Google style) */}
        <button
          type="button"
          aria-label="More"
          className="opacity-0 group-hover:opacity-100 text-[#70757a] hover:text-[#202124] dark:hover:text-white transition p-1"
        >
          <MoreVertical className="w-4 h-4" />
        </button>
      </div>

      {/* Title Section */}
      <a
        href={externalUrl || "#"}
        target={onTitleClick ? undefined : "_blank"}
        rel="noreferrer"
        onClick={handleClick}
        className="block"
      >
        <h3 className="text-[20px] leading-[26px] text-[#1a0dab] dark:text-[#8ab4f8] font-normal hover:underline">
          {title}
        </h3>
      </a>

      {/* Description Snippet */}
      <p className="mt-1 text-[14px] leading-[22px] text-[#4d5156] dark:text-[#bdc1c6]">
        {date && (
          <span className="text-[#70757a] dark:text-[#9aa0a6]">{date} - </span>
        )}
        {description}
      </p>

      {/* Tech Stack Tags */}
      {tags.length > 0 && (
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {tags.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => onTagClick?.(tag)}
              className="text-[12px] px-2.5 py-0.5 rounded-full bg-[#f1f3f4] dark:bg-[#303134] text-[#3c4043] dark:text-[#bdc1c6] hover:bg-[#e8f0fe] hover:text-[#1a73e8] dark:hover:bg-[#3c4043] dark:hover:text-[#8ab4f8] transition-colors"
            >
              {tag}
            </button>
          ))}
        </div>
      )}

      {/* Project Links (Live Demo + GitHub) */}
      {githubUrl && (
        <div className="mt-3 flex flex-wrap items-center gap-2.5">
          {externalUrl && externalUrl !== githubUrl && (
            <a
              href={externalUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-[12px] font-medium px-3 py-1 rounded-full bg-[#e8f0fe] dark:bg-[#1a73e8]/20 text-[#1a73e8] dark:text-[#8ab4f8] hover:underline transition"
            >
              Live Demo <ExternalLink className="w-3 h-3" />
            </a>
          )}
          <a
            href={githubUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 text-[12px] font-medium px-3 py-1 rounded-full border border-[#dadce0] dark:border-[#5f6368] text-[#202124] dark:text-[#e8eaed] hover:bg-[#f1f3f4] dark:hover:bg-[#3c4043] transition"
          >
            <FaGithub className="w-3.5 h-3.5" />
            <span>{externalUrl && externalUrl !== githubUrl ? "GitHub" : "View on GitHub"}</span>
            <ExternalLink className="w-3 h-3 opacity-60" />
          </a>
        </div>
      )}

      {/* Sitelinks Section (Ideal for Resume & Projects) */}
      {sitelinks.length > 0 && (
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-x-12 gap-y-3">
          {sitelinks.map((link, idx) => (
            <div key={link.url + idx} className="flex flex-col">
              {link.onClick ? (
                <button
                  type="button"
                  onClick={link.onClick}
                  className="text-[#1a0dab] dark:text-[#8ab4f8] text-[14px] hover:underline flex items-center gap-1.5 w-fit font-medium text-left"
                >
                  {link.label}
                </button>
              ) : (
                <a
                  href={link.url}
                  download={link.download ? "Abhinav_Chaurasia_Resume.pdf" : undefined}
                  target={link.download ? undefined : "_blank"}
                  rel="noreferrer"
                  className="text-[#1a0dab] dark:text-[#8ab4f8] text-[14px] hover:underline flex items-center gap-1.5 w-fit font-medium"
                >
                  {link.label}
                  {!link.download && <ExternalLink className="w-3 h-3 opacity-50" />}
                </a>
              )}
            </div>
          ))}
        </div>
      )}
    </motion.article>
  );
};

export default SearchResult;