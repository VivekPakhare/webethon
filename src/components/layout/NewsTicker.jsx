import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';

/* ===== Headlines ===== */
const headlines = [
  { id: 1, text: "🔥 NVDA smashes Q2 estimates, stock surges 8%", category: "Stocks" },
  { id: 2, text: "📈 Bitcoin ETF inflows hit record $500M in single day", category: "Crypto" },
  { id: 3, text: "💰 Fed signals two rate cuts by year-end", category: "Macro" },
  { id: 4, text: "🚗 TSLA Cybertruck production ramp exceeds targets", category: "Stocks" },
  { id: 5, text: "⚡ Ethereum Layer-2 ecosystem crosses $50B TVL", category: "Crypto" },
  { id: 6, text: "📱 Apple set to announce new AI chip at WWDC", category: "Stocks" },
  { id: 7, text: "🚀 SOL outpaces ETH in daily active addresses", category: "Crypto" },
  { id: 8, text: "☁️ AMZN AWS revenue beats analyst forecasts", category: "Stocks" },
  { id: 9, text: "🔗 BNB Chain launches zero-fee trading initiative", category: "Crypto" },
  { id: 10, text: "💎 Microsoft Copilot integration drives MSFT to new highs", category: "Stocks" },
  { id: 11, text: "📊 S&P 500 hits fresh all-time high on tech rally", category: "Macro" },
  { id: 12, text: "🐕 DOGE community announces major utility partnership", category: "Crypto" },
  { id: 13, text: "🏦 JPMorgan raises year-end target for Nasdaq by 15%", category: "Macro" },
  { id: 14, text: "⚖️ SEC commissioner calls for clearer crypto framework", category: "Regulation" },
  { id: 15, text: "🌍 Global markets rally as inflation data cools", category: "Macro" },
  { id: 16, text: "💻 GOOGL announces Gemini 3 Ultra with reasoning", category: "Stocks" },
];

const fakeArticles = {
  default: [
    "Markets reacted strongly to the latest developments, with trading volumes surging across major exchanges. Analysts from leading investment banks have adjusted their price targets, citing improved fundamentals and strong institutional interest.",
    "Industry experts suggest this trend could continue into the next quarter, driven by macroeconomic tailwinds and shifting investor sentiment. The broader market implications remain significant as portfolio managers rebalance their positions.",
    "Looking ahead, market participants will be closely watching upcoming earnings reports and Federal Reserve communications for additional catalysts. Technical indicators suggest key support and resistance levels that traders should monitor in the coming sessions.",
  ],
};

const fakeAuthors = [
  "Sarah Chen, Senior Market Analyst",
  "Michael Torres, Chief Strategist",
  "Emily Rodriguez, Financial Correspondent",
  "David Park, Crypto Desk Editor",
  "Lisa Thompson, Markets Reporter",
];

function getRandomAuthor() {
  return fakeAuthors[Math.floor(Math.random() * fakeAuthors.length)];
}

function getRandomTime() {
  const mins = Math.floor(Math.random() * 120) + 5;
  return mins < 60 ? `${mins} minutes ago` : `${Math.floor(mins / 60)}h ${mins % 60}m ago`;
}

/* ===== News Modal ===== */
function NewsModal({ headline, onClose }) {
  if (!headline) return null;
  return (
    <AnimatePresence>
      <motion.div
        className="modal-overlay"
        onClick={onClose}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        <motion.div
          className="modal-content max-w-lg"
          onClick={(e) => e.stopPropagation()}
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.92 }}
          transition={{ type: 'spring', stiffness: 300, damping: 25 }}
        >
          <div className="flex items-start justify-between mb-4">
            <span className="text-[10px] font-semibold text-accent bg-accent/10 px-2 py-0.5 rounded-md uppercase">{headline.category}</span>
            <button onClick={onClose} className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-white/5 transition-colors">
              <X className="w-4 h-4 text-slate-400" />
            </button>
          </div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4 leading-tight">{headline.text}</h2>
          <div className="space-y-3 mb-5">
            {fakeArticles.default.map((p, i) => (
              <p key={i} className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">{p}</p>
            ))}
          </div>
          <div className="border-t border-slate-200 dark:border-surface-border pt-3 flex items-center justify-between text-xs text-slate-400">
            <span>{getRandomAuthor()}</span>
            <span>{getRandomTime()}</span>
          </div>
          <p className="text-[10px] text-slate-400/60 mt-2">Source: TradeX Finance News</p>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

/* ===== News Ticker Component ===== */
export default function NewsTicker() {
  const [selectedHeadline, setSelectedHeadline] = useState(null);

  return (
    <>
      <div className="fixed bottom-16 lg:bottom-0 left-0 lg:left-64 right-0 z-30 bg-white/95 dark:bg-surface-dark/95 backdrop-blur-xl border-t border-slate-200 dark:border-surface-border py-2">
        <div className="news-ticker">
          <div className="news-ticker-content gap-8">
            {[...headlines, ...headlines].map((h, i) => (
              <button
                key={`${h.id}-${i}`}
                onClick={() => setSelectedHeadline(h)}
                className="text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap flex items-center gap-2 hover:text-accent transition-colors cursor-pointer"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-accent shrink-0" />
                {h.text}
              </button>
            ))}
          </div>
        </div>
      </div>

      {selectedHeadline && (
        <NewsModal
          headline={selectedHeadline}
          onClose={() => setSelectedHeadline(null)}
        />
      )}
    </>
  );
}
