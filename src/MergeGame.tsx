import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Bot, Check, GitPullRequest, RotateCcw, User, X } from "lucide-react";

/* =====================================================
   "WHO WROTE THIS PR?" — a tiny guessing game.
   All pull requests below are made-up examples written
   for fun. They are not research data or findings.
===================================================== */

type Author = "human" | "agent";

type Round = {
  title: string;
  file: string;
  lines: { kind: "+" | "-" | " "; text: string }[];
  author: Author;
  tell: string;
};

const rounds: Round[] = [
  {
    title: "fix typo lol",
    file: "src/api/messages.py",
    lines: [
      { kind: "-", text: "def recieve_message(msg):" },
      { kind: "+", text: "def receive_message(msg):" },
    ],
    author: "human",
    tell: "“lol” in a PR title is a very strong human signal.",
  },
  {
    title: "Refactor: improve error handling and add comprehensive input validation",
    file: "src/utils/config.py",
    lines: [
      { kind: " ", text: "def load_config(path):" },
      { kind: "+", text: '    """Load configuration with robust validation."""' },
      { kind: "+", text: "    if not isinstance(path, str):" },
      { kind: "+", text: '        raise TypeError("path must be a string")' },
      { kind: "+", text: "    try:" },
      { kind: "+", text: "        return _read(path)" },
      { kind: "+", text: "    except FileNotFoundError as e:" },
      { kind: "+", text: "        logger.error(f\"Config not found: {e}\")" },
    ],
    author: "agent",
    tell: "“Comprehensive” and “robust” in the same PR? Classic agent energy.",
  },
  {
    title: "temporary hack, will fix properly later",
    file: "src/checkout.js",
    lines: [
      { kind: "+", text: "// TODO: remove before release (2021)" },
      { kind: "+", text: "if (user.id === 4417) return true;" },
    ],
    author: "human",
    tell: "A TODO from years ago guarding one specific user ID. Deeply human.",
  },
  {
    title: "Add unit tests for edge cases in parse_date()",
    file: "tests/test_dates.py",
    lines: [
      { kind: "+", text: "def test_leap_year():" },
      { kind: "+", text: '    assert parse_date("2024-02-29")' },
      { kind: "+", text: "def test_empty_string():" },
      { kind: "+", text: '    assert parse_date("") is None' },
      { kind: "+", text: "def test_unicode_digits():" },
      { kind: "+", text: '    assert parse_date("٢٠٢٤-٠١-٠١")' },
    ],
    author: "agent",
    tell: "Unicode digit tests nobody asked for: thorough, tireless, very agent.",
  },
  {
    title: "it works on my machine",
    file: "config/settings.yaml",
    lines: [
      { kind: "-", text: "timeout: 30" },
      { kind: "+", text: "timeout: 3000" },
    ],
    author: "human",
    tell: "Multiplying a timeout by 100 and hoping for the best. Only a human.",
  },
  {
    title: "Update README.md",
    file: "README.md",
    lines: [
      { kind: "+", text: "## 🚀 Features" },
      { kind: "+", text: "## 📦 Installation" },
      { kind: "+", text: "## 🛠️ Usage" },
      { kind: "+", text: "## 🤝 Contributing" },
    ],
    author: "agent",
    tell: "One emoji per heading, perfectly consistent. The agents love a rocket.",
  },
];

const verdicts = [
  { min: 6, text: "Perfect score. Maintainers should be hiring you as a reviewer." },
  { min: 4, text: "Sharp eye! You'd catch most of them in review." },
  { min: 2, text: "Not bad — it's harder than it looks, right?" },
  { min: 0, text: "The agents fooled you. Don't worry, they fool a lot of people." },
];

function lineClass(kind: "+" | "-" | " ") {
  if (kind === "+") return "bg-teal/25 text-[#CFEAE5]";
  if (kind === "-") return "bg-berry/30 text-[#F6D3E2]";
  return "text-white/60";
}

export default function MergeGame() {
  const [index, setIndex] = useState(0);
  const [guess, setGuess] = useState<Author | null>(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);

  const round = rounds[index];
  const correct = guess !== null && guess === round.author;

  const choose = (author: Author) => {
    if (guess) return;
    setGuess(author);
    if (author === round.author) setScore((s) => s + 1);
  };

  const next = () => {
    if (index === rounds.length - 1) {
      setDone(true);
      return;
    }
    setIndex((i) => i + 1);
    setGuess(null);
  };

  const restart = () => {
    setIndex(0);
    setGuess(null);
    setScore(0);
    setDone(false);
  };

  const verdict = verdicts.find((v) => score >= v.min)!;

  return (
    <div className="mx-auto w-full max-w-md overflow-hidden rounded-2xl border border-line bg-cream shadow-[0_24px_50px_-30px_rgba(46,24,50,0.55)]">
      {/* Header */}
      <div className="flex items-center gap-3 border-b border-line bg-paper px-5 py-3.5">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-fill text-white">
          <GitPullRequest size={16} aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className="font-serif text-lg leading-tight text-ink">Who wrote this PR?</p>
          <p className="text-[11px] text-muted">Human or AI coding agent — you decide.</p>
        </div>
        {!done && (
          <span className="ml-auto shrink-0 rounded-full bg-gold-soft px-2.5 py-0.5 font-mono text-[11px] font-semibold text-gold-ink">
            {index + 1}/{rounds.length}
          </span>
        )}
      </div>

      {/* Progress */}
      <div className="flex gap-1 px-5 pt-3" aria-hidden="true">
        {rounds.map((_, i) => (
          <span
            key={i}
            className={`h-1 flex-1 rounded-full transition-colors duration-300 ${
              done || i < index || (i === index && guess)
                ? "bg-gradient-to-r from-plum to-berry"
                : "bg-line"
            }`}
          />
        ))}
      </div>

      <div className="px-5 pb-5 pt-3">
        <AnimatePresence mode="wait">
          {!done ? (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.25 }}
            >
              <p className="text-sm font-semibold leading-snug text-ink">{round.title}</p>

              {/* Diff */}
              <div className="mt-2 overflow-hidden rounded-lg bg-plum-deep">
                <p className="border-b border-white/10 px-3 py-1.5 font-mono text-[10px] text-white/60">
                  {round.file}
                </p>
                <pre className="overflow-x-auto py-1.5 font-mono text-[11px] leading-5">
                  {round.lines.map((line, i) => (
                    <div key={i} className={`px-3 ${lineClass(line.kind)}`}>
                      <span className="mr-2 select-none opacity-60">{line.kind}</span>
                      {line.text}
                    </div>
                  ))}
                </pre>
              </div>

              {/* Choices or verdict */}
              {!guess ? (
                <div className="mt-4 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => choose("human")}
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-fill px-4 py-2.5 text-sm font-semibold text-white transition-all hover:-translate-y-0.5 hover:bg-plum-light"
                  >
                    <User size={15} aria-hidden="true" />
                    Human
                  </button>
                  <button
                    type="button"
                    onClick={() => choose("agent")}
                    className="inline-flex items-center justify-center gap-2 rounded-full border border-berry/40 bg-paper px-4 py-2.5 text-sm font-semibold text-berry transition-all hover:-translate-y-0.5 hover:border-berry hover:bg-berry hover:text-white"
                  >
                    <Bot size={15} aria-hidden="true" />
                    AI agent
                  </button>
                </div>
              ) : (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25 }}
                  className="mt-4"
                  aria-live="polite"
                >
                  <div
                    className={`rounded-xl px-4 py-3 ${
                      correct ? "bg-teal-soft" : "bg-berry-soft"
                    }`}
                  >
                    <p
                      className={`flex items-center gap-2 text-sm font-semibold ${
                        correct ? "text-teal" : "text-berry"
                      }`}
                    >
                      {correct ? <Check size={16} /> : <X size={16} />}
                      {correct ? "Nice catch!" : "Not quite."} Written by{" "}
                      {round.author === "human" ? "a human" : "an AI agent"}.
                    </p>
                    <p className="mt-1 text-xs leading-5 text-ink/80">{round.tell}</p>
                  </div>
                  <button
                    type="button"
                    onClick={next}
                    className="mt-3 w-full rounded-full bg-plum-deep px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-fill"
                  >
                    {index === rounds.length - 1 ? "See my score" : "Next PR →"}
                  </button>
                </motion.div>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="done"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3 }}
              className="py-3 text-center"
            >
              <p className="font-serif text-5xl text-plum">
                {score}
                <span className="text-2xl text-muted">/{rounds.length}</span>
              </p>
              <p className="mt-3 text-sm font-medium text-ink">{verdict.text}</p>
              <p className="mt-3 text-xs leading-5 text-muted">
                Telling human and AI contributions apart — and deciding what to
                merge — is getting harder. That's part of what I{" "}
                <a href="#research" className="font-semibold text-plum underline underline-offset-2 hover:text-berry">
                  study
                </a>
                .
              </p>
              <button
                type="button"
                onClick={restart}
                className="mt-4 inline-flex items-center gap-2 rounded-full border border-line bg-paper px-4 py-2 text-sm font-semibold text-ink transition-colors hover:border-plum hover:text-plum"
              >
                <RotateCcw size={14} aria-hidden="true" />
                Play again
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <p className="border-t border-line bg-paper px-5 py-2 text-center text-[10px] text-muted">
        Made-up examples, just for fun — not research data.
      </p>
    </div>
  );
}
