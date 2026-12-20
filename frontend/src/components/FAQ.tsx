import React, { useState } from 'react';
import { Plus, Minus, HelpCircle } from 'lucide-react';

interface FAQItem {
  question: string;
  answer: string;
}

export const FAQ: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const faqs: FAQItem[] = [
    {
      question: "What is Quadratic Funding & how does this round work?",
      answer: "Each project's score is computed on-chain as the square of the sum of the square roots of each contributor's total: (Σ √c_i)². After the round ends, the sponsor matching pool is allocated proportionally to those scores using floor integer arithmetic. The exact deployed contract and network are configured through VITE_* environment variables."
    },
    {
      question: "How is my impact amplified?",
      answer: "Square roots compress large individual amounts and reward breadth: many small contributions can out-score a single large contribution. The results page shows the actual indexed contributors and scores for this round rather than a benchmark scenario."
    },
    {
      question: "How does Merkle eligibility prevent Sybil attacks?",
      answer: "Every contribution must include a Merkle proof that the contract validates against the published eligibility root. Multiple contributions from the same address are aggregated into one contributor total, so splitting a contribution into several transactions cannot inflate a score. Proofs are fetched from the configured backend, not generated from a built-in sample list."
    },
    {
      question: "Where is the round deployed?",
      answer: "The app reads its chain ID, RPC URL, contract address and deployment block from environment configuration. The contract's own startTime(), endTime() and finalized() values are surfaced by the backend; no fictional round window is hard-coded in the UI."
    },
    {
      question: "How do project leads claim their funds?",
      answer: "After the on-chain end time, anyone can call finalize(). Then only the registered payout address of each project can call withdraw(projectId) to receive contributions plus its allocated match. The withdrawal page reads the indexed payout address, finalized state and prior withdrawals from the backend before enabling the action."
    }
  ];

  return (
    <section id="faq" className="py-16 px-6 sm:px-10 max-w-7xl mx-auto">
      <div className="mb-10 text-center sm:text-left">
        <div className="inline-flex items-center space-x-2 text-xs font-semibold text-pear bg-obsidian-card px-3 py-1 rounded-full border border-obsidian-border mb-3">
          <HelpCircle className="w-3.5 h-3.5" />
          <span>Mechanics & Specs</span>
        </div>
        <h2 className="text-3xl sm:text-4xl font-serif text-canvas tracking-tight">FREQUENTLY ASKED QUESTIONS</h2>
        <p className="text-sm text-mist/70 mt-1">How the configured round works and where its data comes from.</p>
      </div>

      <div className="space-y-3">
        {faqs.map((faq, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div
              key={idx}
              className="border border-obsidian-border bg-obsidian-card/60 hover:bg-obsidian-card rounded-2xl overflow-hidden transition-all duration-200"
            >
              <button
                onClick={() => setOpenIndex(isOpen ? null : idx)}
                className="w-full flex items-center justify-between p-5 text-left text-sm sm:text-base font-semibold text-canvas hover:text-pear transition-colors"
              >
                <span>{faq.question}</span>
                <span className="ml-4 p-1 rounded-full bg-obsidian-surface text-mist">
                  {isOpen ? <Minus className="w-4 h-4 text-pear" /> : <Plus className="w-4 h-4" />}
                </span>
              </button>

              {isOpen && (
                <div className="px-5 pb-5 pt-1 text-xs sm:text-sm text-mist/80 leading-relaxed border-t border-obsidian-border/50">
                  {faq.answer}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};
