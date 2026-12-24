import { motion } from "framer-motion";

interface Fact {
  label: string;
  value: React.ReactNode; 
}

interface KnowledgePanelProps {
  title: string;
  subtitle?: string;
  description?: string;
  facts?: Fact[];
  link?: string;
  accent?: string;
  initials?: string;
  bannerImage?: string;
  avatarImage?: string;
  statusText?: string;
}

const KnowledgePanel = ({
  title,
  subtitle,
  description,
  facts = [],
  accent = "#4285F4",
  initials,
  bannerImage,
  avatarImage,
  statusText,
}: KnowledgePanelProps) => {
  return (
    <motion.aside
      initial={{ opacity: 0, x: 12 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.4, delay: 0.15 }}
      className="w-full lg:max-w-sm bg-white dark:bg-[#1f1f20] border border-[#dadce0] dark:border-[#3c4043] rounded-xl overflow-hidden"
    >
      {avatarImage ? (
        <div className="relative">
          {/* Subtle 4-color Google accent stripe */}
          <div className="h-[3px] w-full flex">
            <span className="flex-1 bg-[#4285F4]" />
            <span className="flex-1 bg-[#EA4335]" />
            <span className="flex-1 bg-[#FBBC05]" />
            <span className="flex-1 bg-[#34A853]" />
          </div>

          {/* Minimal architectural dot-grid backdrop */}
          <div
            className="h-24 w-full bg-[#f4f6f9] dark:bg-[#18191b] relative overflow-hidden"
            style={{
              backgroundImage:
                "radial-gradient(rgba(66,133,244,0.22) 1px, transparent 1px)",
              backgroundSize: "16px 16px",
            }}
          >
            <div className="absolute inset-0 bg-gradient-to-br from-[#4285F4]/10 via-transparent to-[#34A853]/10 dark:from-[#4285F4]/15 dark:to-[#34A853]/10" />
            {statusText && (
              <div className="absolute top-3 right-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/90 dark:bg-[#202124]/90 border border-[#dadce0] dark:border-[#3c4043] text-[11px] font-medium text-[#137333] dark:text-[#81c995] backdrop-blur-xs">
                <span className="w-1.5 h-1.5 rounded-full bg-[#34A853]" />
                {statusText}
              </div>
            )}
          </div>

          {/* Overlapping profile portrait */}
          <div className="px-5 -mt-10 relative z-10 flex items-end justify-between">
            <div className="p-[2.5px] rounded-full bg-conic from-[#4285F4] via-[#EA4335] to-[#34A853] shadow-md">
              <div className="bg-white dark:bg-[#1f1f20] rounded-full p-[3px]">
                <img
                  src={avatarImage}
                  alt={title}
                  className="w-16 h-16 rounded-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      ) : bannerImage ? (
        <div className="relative h-36 w-full overflow-hidden bg-[#1b1d21]">
          <img
            src={bannerImage}
            alt={`${title} banner`}
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-black/25 dark:from-[#1f1f20] to-transparent pointer-events-none" />
        </div>
      ) : (
        <div
          className="h-28 flex items-center justify-center text-white text-3xl font-semibold"
          style={{
            background: `linear-gradient(135deg, ${accent} 0%, ${accent}cc 100%)`,
          }}
        >
          {initials}
        </div>
      )}
      <div className={avatarImage ? "px-5 pt-3 pb-5" : "p-5"}>
        <h3 className="text-[22px] leading-7 font-medium text-[#202124] dark:text-white">
          {title}
        </h3>
        {subtitle && (
          <div className="text-[14px] text-[#5f6368] dark:text-[#9aa0a6] mt-0.5">
            {subtitle}
          </div>
        )}
        {description && (
          <p className="text-[14px] leading-[22px] text-[#3c4043] dark:text-[#e8eaed] mt-3">
            {description}
          </p>
        )}

        {facts.length > 0 && (
          <dl className="mt-4 divide-y divide-[#ecedef] dark:divide-[#3c4043]">
            {facts.map((f) => (
              <div key={f.label} className="flex justify-between gap-3 py-2 text-[14px]">
                <dt className="text-[#5f6368] dark:text-[#9aa0a6]">{f.label}</dt>
                <dd className="text-[#202124] dark:text-[#e8eaed] font-medium text-right">
                  {f.value}
                </dd>
              </div>
            ))}
          </dl>
        )}


      </div>
    </motion.aside>
  );
};

export default KnowledgePanel;