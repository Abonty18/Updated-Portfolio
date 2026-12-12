import { useEffect, useState, type ReactNode } from "react";
import {
  AnimatePresence,
  motion,
  MotionConfig,
  useScroll,
  useSpring,
} from "framer-motion";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  BarChart3,
  Bot,
  Brain,
  Check,
  Copy,
  Download,
  GitPullRequest,
  HeartHandshake,
  History,
  Mail,
  Menu,
  Moon,
  Quote,
  Sun,
  Trophy,
  X,
} from "lucide-react";
import { FaGithub, FaLinkedin } from "react-icons/fa";
import { SiGooglescholar, SiOrcid } from "react-icons/si";
import { Analytics } from "@vercel/analytics/react";
import {
  academicProjects,
  affiliationLinks,
  awards,
  coursework,
  curiousQuestions,
  currentRole,
  earlierProjects,
  experiences,
  links,
  logoPhrases,
  publications,
  researchInterests,
  skills,
  type Publication,
  type PublicationKind,
} from "./data";
import Mascot from "./Mascot";
import EasterEgg, { EASTER_EGG_EVENT } from "./EasterEgg";

/* =====================================================
   SHARED BUILDING BLOCKS
===================================================== */

const sectionPad =
  "scroll-mt-20 px-6 py-20 md:scroll-mt-24 md:py-24";

const h2Class =
  "max-w-3xl text-3xl leading-[1.1] tracking-tight text-ink sm:text-4xl lg:text-[44px]";

const leadClass =
  "mt-5 max-w-2xl text-base leading-7 text-muted sm:text-lg sm:leading-8 text-justify hyphens-auto";

const interestIcons = [Bot, BarChart3, GitPullRequest, History, HeartHandshake, Brain];

function Reveal({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.6, delay }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

function SectionLabel({ children, light = false }: { children: ReactNode; light?: boolean }) {
  return (
    <p
      className={`flex items-center gap-3 text-sm font-medium uppercase tracking-[0.25em] ${
        light ? "text-gold" : "text-plum"
      }`}
    >
      <span className="h-px w-8 bg-gradient-to-r from-berry to-gold" aria-hidden="true" />
      {children}
    </p>
  );
}

function Tag({ children }: { children: ReactNode }) {
  return (
    <span className="rounded-full border border-line bg-paper px-3 py-1 text-xs text-muted">
      {children}
    </span>
  );
}

/** Hand-drawn style underline that draws itself in. */
function Scribble({
  className = "",
  delay = 0.9,
  color = "var(--color-gold)",
}: {
  className?: string;
  delay?: number;
  color?: string;
}) {
  return (
    <svg
      viewBox="0 0 300 20"
      preserveAspectRatio="none"
      className={`pointer-events-none absolute left-0 w-full ${className}`}
      aria-hidden="true"
    >
      <motion.path
        d="M4 14 C 60 4, 120 4, 170 10 S 260 16, 296 6"
        fill="none"
        stroke={color}
        strokeWidth="4"
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        whileInView={{ pathLength: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.9, delay, ease: "easeInOut" }}
      />
    </svg>
  );
}

function ExternalLink({
  href,
  children,
  className = "",
}: {
  href: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex items-center gap-1 font-medium text-plum underline-offset-4 transition-colors hover:text-berry hover:underline ${className}`}
    >
      {children}
      <ArrowUpRight size={14} aria-hidden="true" />
    </a>
  );
}

const socialLinks = [
  { href: links.github, label: "GitHub", icon: <FaGithub size={19} />, external: true },
  { href: links.linkedin, label: "LinkedIn", icon: <FaLinkedin size={19} />, external: true },
  { href: links.scholar, label: "Google Scholar", icon: <SiGooglescholar size={18} />, external: true },
  { href: links.orcid, label: "ORCID", icon: <SiOrcid size={18} />, external: true },
  { href: links.emails.length ? `mailto:${links.emails[0].address}` : "", label: "Email", icon: <Mail size={19} />, external: false },
].filter((link) => link.href);

const navLinks = [
  { label: "About", href: "#about" },
  { label: "Research", href: "#research" },
  { label: "Publications", href: "#publications" },
  { label: "Projects", href: "#projects" },
  { label: "Experience", href: "#experience" },
  { label: "Education", href: "#education" },
  { label: "Contact", href: "#contact" },
];

/* =====================================================
   HOOKS
===================================================== */

/** Which section is on screen, for the nav highlight. */
function useActiveSection(ids: string[]) {
  const [active, setActive] = useState("");

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(entry.target.id);
        });
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [ids]);

  return active;
}

function useCycle(length: number, ms: number) {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setIndex((i) => (i + 1) % length), ms);
    return () => clearInterval(timer);
  }, [length, ms]);
  return index;
}

/** Light / dark theme, remembered per visitor. */
function useTheme() {
  const [dark, setDark] = useState(() =>
    typeof document !== "undefined" && document.documentElement.classList.contains("dark"),
  );

  const toggle = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("theme", next ? "dark" : "light");
    } catch {
      /* private mode: still works for this visit */
    }
  };

  return { dark, toggle };
}

function ThemeToggle({ dark, toggle }: { dark: boolean; toggle: () => void }) {
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      title={dark ? "Light mode" : "Dark mode"}
      className="flex h-9 w-9 items-center justify-center rounded-full border border-line text-muted transition-colors hover:border-plum/40 hover:text-plum"
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={dark ? "sun" : "moon"}
          initial={{ opacity: 0, rotate: -90, scale: 0.6 }}
          animate={{ opacity: 1, rotate: 0, scale: 1 }}
          exit={{ opacity: 0, rotate: 90, scale: 0.6 }}
          transition={{ duration: 0.2 }}
          className="flex"
        >
          {dark ? <Sun size={16} /> : <Moon size={16} />}
        </motion.span>
      </AnimatePresence>
    </button>
  );
}

const sectionIds = navLinks.map((l) => l.href.slice(1));

/* =====================================================
   PUBLICATION CARD
===================================================== */

function PublicationCard({
  publication,
  index,
}: {
  publication: Publication;
  index: number;
}) {
  const [showCite, setShowCite] = useState(false);
  const [copied, setCopied] = useState(false);

  const copyBibtex = async () => {
    if (!publication.bibtex) return;
    try {
      await navigator.clipboard.writeText(publication.bibtex);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.6, delay: index * 0.08 }}
      className="group relative overflow-hidden rounded-2xl border border-line bg-paper p-6 transition-all duration-300 hover:-translate-y-1 hover:border-plum/30 hover:shadow-[0_18px_40px_-24px_rgba(99,59,104,0.45)] sm:p-8"
    >
      <span
        className={`absolute inset-y-0 left-0 w-1 ${
          publication.published
            ? "bg-gradient-to-b from-plum via-berry to-gold"
            : "bg-gradient-to-b from-gold to-gold/30"
        }`}
        aria-hidden="true"
      />

      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-xs font-medium uppercase tracking-[0.18em]">
        <span className="text-plum">{publication.year}</span>
        <span className="text-line" aria-hidden="true">·</span>
        <span className="font-semibold text-berry">{publication.kind}</span>
        <span className="text-line" aria-hidden="true">·</span>
        <span className="text-muted">{publication.type}</span>
        <span
          className={`ml-auto rounded-full px-3 py-1 text-[11px] tracking-[0.12em] ${
            publication.published
              ? "bg-fill text-white"
              : "bg-gold-soft text-gold-ink"
          }`}
        >
          {publication.status}
        </span>
      </div>

      <h3 className="mt-4 max-w-4xl text-xl leading-snug text-ink sm:text-2xl">
        {publication.title}
      </h3>

      <p className="mt-3 max-w-4xl text-sm leading-6 text-muted">
        {publication.authors.map((author, i) => (
          <span key={author}>
            {author === "Labiba Farah" ? (
              <span className="font-semibold text-ink underline decoration-gold decoration-2 underline-offset-4">
                {author}
              </span>
            ) : (
              author
            )}
            {i < publication.authors.length - 1 && ", "}
          </span>
        ))}
      </p>

      <p className="mt-2 text-sm italic text-plum">{publication.venue}</p>

      <p className="mt-4 max-w-3xl text-sm leading-6 text-muted sm:text-base sm:leading-7 text-justify hyphens-auto">
        {publication.description}
      </p>

      <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-line pt-5 text-sm">
        {publication.links.map((link) => (
          <a
            key={link.href}
            href={link.href}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-full border border-line px-4 py-1.5 font-medium text-plum transition-colors hover:border-plum hover:bg-fill hover:text-white"
          >
            {link.label}
            <ArrowUpRight size={14} aria-hidden="true" />
          </a>
        ))}

        {publication.bibtex && (
          <button
            type="button"
            onClick={() => setShowCite(!showCite)}
            aria-expanded={showCite}
            className="inline-flex items-center gap-1.5 rounded-full border border-line px-4 py-1.5 font-medium text-plum transition-colors hover:border-berry hover:text-berry"
          >
            <Quote size={14} aria-hidden="true" />
            {showCite ? "Hide BibTeX" : "Cite"}
          </button>
        )}
      </div>

      {publication.bibtex && (
        <motion.div
          initial={false}
          animate={{ height: showCite ? "auto" : 0, opacity: showCite ? 1 : 0 }}
          transition={{ duration: 0.3 }}
          className="overflow-hidden"
          aria-hidden={!showCite}
        >
          <div className="relative mt-4 rounded-xl bg-plum-deep p-4 pr-12">
            <pre className="overflow-x-auto whitespace-pre text-xs leading-5 text-white/90">
              {publication.bibtex}
            </pre>
            <button
              type="button"
              onClick={copyBibtex}
              tabIndex={showCite ? 0 : -1}
              aria-label="Copy BibTeX"
              className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 text-white/90 transition-colors hover:bg-white/20"
            >
              {copied ? <Check size={15} /> : <Copy size={15} />}
            </button>
          </div>
        </motion.div>
      )}
    </motion.article>
  );
}

/* =====================================================
   HERO PORTRAIT
===================================================== */

function Portrait() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, delay: 0.3 }}
      className="relative mx-auto w-60 sm:w-72 lg:w-80"
    >
      <div
        className="absolute inset-0 translate-x-3 translate-y-3 rounded-2xl border border-plum/25"
        aria-hidden="true"
      />
      <div className="relative overflow-hidden rounded-2xl bg-sand shadow-[0_24px_50px_-28px_rgba(46,24,50,0.55)] ring-1 ring-line">
        <img
          src="/labiba.jpg"
          alt="Portrait of Labiba Farah"
          className="aspect-[4/5] w-full object-cover object-top"
        />
      </div>
    </motion.div>
  );
}

/* =====================================================
   EMAIL CARD — click to copy
===================================================== */

function EmailCard({ address, label }: { address: string; label: string }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    let ok: boolean;
    try {
      await navigator.clipboard.writeText(address);
      ok = true;
    } catch {
      // Older / restricted browsers: fall back to a temporary text field
      const field = document.createElement("textarea");
      field.value = address;
      field.setAttribute("readonly", "");
      field.style.position = "fixed";
      field.style.opacity = "0";
      document.body.appendChild(field);
      field.select();
      try {
        ok = document.execCommand("copy");
      } catch {
        ok = false;
      }
      field.remove();
    }
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } else {
      window.location.href = `mailto:${address}`;
    }
  };

  return (
    <div className="group flex items-center gap-2 rounded-2xl border border-white/15 bg-white/5 p-2 pr-3 backdrop-blur transition-all hover:-translate-y-0.5 hover:border-gold/60 hover:bg-white/10">
      <button
        type="button"
        onClick={copy}
        className="flex min-w-0 flex-1 items-center gap-4 rounded-xl p-2 text-left"
        aria-label={`Copy ${address}`}
      >
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gold/15 text-gold transition-colors group-hover:bg-gold group-hover:text-plum-deep">
          {copied ? <Check size={19} aria-hidden="true" /> : <Copy size={18} aria-hidden="true" />}
        </span>
        <span className="min-w-0">
          <span className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-gold">
            {label}
            <AnimatePresence>
              {copied && (
                <motion.span
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="rounded-full bg-gold px-2 py-0.5 text-[10px] tracking-wider text-plum-deep"
                  role="status"
                >
                  copied!
                </motion.span>
              )}
            </AnimatePresence>
          </span>
          <span className="mt-0.5 block break-all text-sm font-medium text-white sm:text-base">
            {address}
          </span>
        </span>
      </button>
      <a
        href={`mailto:${address}`}
        aria-label={`Write an email to ${address}`}
        title="Open in your mail app"
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-white/60 transition-colors hover:bg-white/10 hover:text-gold"
      >
        <Mail size={17} aria-hidden="true" />
      </a>
    </div>
  );
}

/* =====================================================
   PUBLICATION LIST — filter by kind
===================================================== */

const publicationKinds: PublicationKind[] = ["Journal", "Conference", "Preprint", "Dataset"];

function PublicationList() {
  const [kind, setKind] = useState<"All" | PublicationKind>("All");

  // Only offer kinds that have at least one entry
  const options: ("All" | PublicationKind)[] = [
    "All",
    ...publicationKinds.filter((k) => publications.some((p) => p.kind === k)),
  ];
  const count = (k: "All" | PublicationKind) =>
    k === "All" ? publications.length : publications.filter((p) => p.kind === k).length;
  const shown = kind === "All" ? publications : publications.filter((p) => p.kind === kind);

  return (
    <div className="mt-10">
      <div
        role="group"
        aria-label="Filter publications by type"
        className="no-scrollbar inline-flex max-w-full gap-0.5 overflow-x-auto rounded-full border border-line bg-cream p-1.5"
      >
        {options.map((k) => {
          const isActive = kind === k;
          return (
            <button
              key={k}
              type="button"
              onClick={() => setKind(k)}
              aria-pressed={isActive}
              className="relative shrink-0 whitespace-nowrap rounded-full px-2.5 py-2 text-[13px] font-medium sm:px-4 sm:text-sm"
            >
              {isActive && (
                <motion.span
                  layoutId="publication-kind"
                  className="absolute inset-0 rounded-full bg-fill"
                  transition={{ type: "spring", stiffness: 380, damping: 32 }}
                />
              )}
              <span
                className={`relative transition-colors ${
                  isActive ? "text-white" : "text-muted hover:text-plum"
                }`}
              >
                {k === "All" ? "All" : k === "Dataset" ? "Datasets" : `${k}s`}{" "}
                <span className="tabular-nums opacity-60">{count(k)}</span>
              </span>
            </button>
          );
        })}
      </div>

      <motion.div layout className="mt-8 space-y-5">
        <AnimatePresence mode="popLayout" initial={false}>
          {shown.map((publication, index) => (
            <motion.div
              key={publication.title}
              layout
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.3 }}
            >
              <PublicationCard publication={publication} index={index} />
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}

/* =====================================================
   APP
===================================================== */

function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [logoIndex, setLogoIndex] = useState(0);
  const [logoClicks, setLogoClicks] = useState(0);
  const theme = useTheme();
  const questionIndex = useCycle(curiousQuestions.length, 3800);
  const active = useActiveSection(sectionIds);

  const closeMenu = () => setMenuOpen(false);

  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 25 });

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen overflow-x-hidden bg-cream text-ink">
        {/* Scroll progress */}
        <motion.div
          style={{ scaleX: progress, transformOrigin: "0%" }}
          className="fixed left-0 right-0 top-0 z-[60] h-[3px] bg-gradient-to-r from-plum via-berry to-gold"
          aria-hidden="true"
        />

        {/* =====================================================
            NAVIGATION
        ===================================================== */}

        <header className="fixed left-0 right-0 top-0 z-50 border-b border-line/70 bg-cream/85 backdrop-blur-xl">
          <nav className="mx-auto max-w-6xl px-6" aria-label="Main">
            <div className="flex h-[68px] items-center justify-between">
              <a
                href="#home"
                onClick={() => {
                  closeMenu();
                  setLogoIndex((i) => (i + 1) % logoPhrases.length);
                  const clicks = logoClicks + 1;
                  setLogoClicks(clicks);
                  if (clicks % 5 === 0) window.dispatchEvent(new Event(EASTER_EGG_EVENT));
                }}
                className="group relative font-serif text-xl italic tracking-tight text-ink"
                title="click me again"
              >
                <AnimatePresence mode="wait">
                  <motion.span
                    key={logoIndex}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.25 }}
                    className="inline-block transition-colors duration-300 group-hover:text-plum"
                  >
                    {logoPhrases[logoIndex]}
                    <span className="text-berry">.</span>
                  </motion.span>
                </AnimatePresence>
              </a>

              <div className="hidden items-center gap-1 lg:flex">
                {navLinks.map((link) => {
                  const isActive = active === link.href.slice(1);
                  return (
                    <a
                      key={link.href}
                      href={link.href}
                      aria-current={isActive ? "true" : undefined}
                      className={`relative rounded-full px-3 py-1.5 text-sm transition-colors ${
                        isActive ? "text-plum" : "text-muted hover:text-plum"
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="nav-pill"
                          className="absolute inset-0 rounded-full bg-plum/10"
                          transition={{ type: "spring", stiffness: 350, damping: 30 }}
                        />
                      )}
                      <span className="relative">{link.label}</span>
                    </a>
                  );
                })}

                {socialLinks.length > 0 && (
                  <div className="ml-3 flex items-center gap-4 border-l border-line pl-5">
                    {socialLinks.map((link) => (
                      <a
                        key={link.label}
                        href={link.href}
                        {...(link.external
                          ? { target: "_blank", rel: "noopener noreferrer" }
                          : {})}
                        aria-label={link.label}
                        className="text-muted transition-all hover:-translate-y-0.5 hover:text-berry"
                      >
                        {link.icon}
                      </a>
                    ))}
                  </div>
                )}

                <div className="ml-4">
                  <ThemeToggle {...theme} />
                </div>
              </div>

              <div className="flex items-center gap-2 lg:hidden">
              <ThemeToggle {...theme} />
              <button
                type="button"
                onClick={() => setMenuOpen(!menuOpen)}
                aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
                aria-expanded={menuOpen}
                className="flex h-10 w-10 items-center justify-center rounded-full text-ink transition-colors hover:bg-sand lg:hidden"
              >
                {menuOpen ? <X size={23} /> : <Menu size={23} />}
              </button>
              </div>
            </div>

            <motion.div
              initial={false}
              animate={{ height: menuOpen ? "auto" : 0, opacity: menuOpen ? 1 : 0 }}
              className="overflow-hidden lg:hidden"
            >
              <div className="border-t border-line py-4">
                <div className="flex flex-col">
                  {navLinks.map((link) => (
                    <a
                      key={link.href}
                      href={link.href}
                      onClick={closeMenu}
                      tabIndex={menuOpen ? 0 : -1}
                      className="border-b border-line/60 py-3 text-base text-muted transition-colors hover:text-plum"
                    >
                      {link.label}
                    </a>
                  ))}
                </div>

                {socialLinks.length > 0 && (
                  <div className="flex items-center gap-5 pt-4">
                    {socialLinks.map((link) => (
                      <a
                        key={link.label}
                        href={link.href}
                        tabIndex={menuOpen ? 0 : -1}
                        {...(link.external
                          ? { target: "_blank", rel: "noopener noreferrer" }
                          : {})}
                        aria-label={link.label}
                        className="text-muted transition-colors hover:text-plum"
                      >
                        {link.icon}
                      </a>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          </nav>
        </header>

        {/* =====================================================
            HERO
        ===================================================== */}

        <main id="home" className="relative overflow-hidden">
          <div className="pointer-events-none absolute inset-0" aria-hidden="true">
            <motion.div
              animate={{ y: [0, -14, 0], x: [0, 8, 0] }}
              transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
              className="absolute -left-32 top-24 h-96 w-96 rounded-full bg-plum/10 blur-3xl"
            />
            <motion.div
              animate={{ y: [0, 12, 0], x: [0, -10, 0] }}
              transition={{ duration: 11, repeat: Infinity, ease: "easeInOut" }}
              className="absolute right-0 top-20 h-[28rem] w-[28rem] rounded-full bg-berry/10 blur-3xl"
            />
            <div className="absolute bottom-0 left-1/3 h-72 w-72 rounded-full bg-gold/15 blur-3xl" />
            {/* dotted grid texture */}
            <div className="absolute inset-0 bg-[radial-gradient(circle,rgba(99,59,104,0.12)_1px,transparent_1px)] [background-size:22px_22px] [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_70%)]" />
          </div>

          <section className="relative mx-auto grid min-h-[92vh] max-w-6xl items-center gap-14 px-6 pb-16 pt-28 sm:pt-32 lg:grid-cols-[1.25fr_0.75fr] lg:gap-10">
            <div>
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7 }}
                className="inline-flex flex-wrap items-center gap-x-2 gap-y-1 rounded-2xl border border-plum/15 bg-paper/70 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-plum backdrop-blur sm:whitespace-nowrap sm:rounded-full"
              >
                <span>Graduate Researcher</span>
                <span className="text-berry" aria-hidden="true">·</span>
                <span>Software Engineer</span>
                <span className="text-berry" aria-hidden="true">·</span>
                <span>Curious Human</span>
              </motion.p>

              <motion.h1
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.1 }}
                className="mt-6 text-[2.6rem] leading-[1.05] tracking-tight sm:text-6xl lg:text-[68px]"
              >
                Hi, I'm{" "}
                <span className="relative inline-block whitespace-nowrap">
                  <span className="bg-gradient-to-r from-plum via-berry to-plum bg-clip-text text-transparent">
                    Labiba Farah.
                  </span>
                  <Scribble className="-bottom-3 h-4" />
                </span>
              </motion.h1>

              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.25 }}
                className="mt-8 max-w-xl space-y-3 text-base leading-7 text-muted sm:text-lg sm:leading-8 text-justify hyphens-auto"
              >
                <p>
                  I'm a graduate researcher at Queen's University exploring how
                  artificial intelligence is changing the way we build,
                  maintain, and interact with software.
                </p>
                <p>
                  My research brings together{" "}
                  <span className="font-medium text-ink">empirical software engineering</span>,{" "}
                  <span className="font-medium text-ink">AI agents</span>, and{" "}
                  <span className="font-medium text-ink">human-centered computing</span>.
                </p>
              </motion.div>

              {/* Currently wondering */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.8, delay: 0.5 }}
                className="mt-6 flex min-h-[3.5rem] max-w-xl items-start gap-3"
              >
                <span className="mt-0.5 shrink-0 font-hand text-2xl leading-none text-berry">
                  currently wondering:
                </span>
                <AnimatePresence mode="wait">
                  <motion.span
                    key={questionIndex}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.35 }}
                    className="font-hand text-2xl leading-tight text-plum"
                    aria-live="polite"
                  >
                    {curiousQuestions[questionIndex]}
                  </motion.span>
                </AnimatePresence>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.45 }}
                className="mt-7 grid gap-3 sm:flex sm:flex-wrap"
              >
                <a
                  href="#research"
                  className="group inline-flex items-center justify-center gap-2 rounded-full border border-transparent sm:min-w-[240px] bg-fill px-6 py-3 text-sm font-semibold text-white shadow-[0_12px_30px_-12px_rgba(99,59,104,0.7)] transition-all hover:-translate-y-0.5 hover:bg-plum-light sm:text-base"
                >
                  Explore My Research
                  <ArrowDown size={18} className="transition-transform group-hover:translate-y-0.5" />
                </a>

                <a
                  href="#publications"
                  className="inline-flex items-center justify-center gap-2 rounded-full sm:min-w-[240px] border border-line bg-paper px-6 py-3 text-sm font-semibold text-ink transition-all hover:-translate-y-0.5 hover:border-berry/50 hover:text-berry sm:text-base"
                >
                  View Publications
                </a>

                {links.cv && (
                  <a
                    href={links.cv}
                    download
                    className="inline-flex items-center justify-center gap-2 rounded-full sm:min-w-[240px] border border-line bg-paper px-6 py-3 text-sm font-semibold text-ink transition-all hover:-translate-y-0.5 hover:border-berry/50 hover:text-berry sm:text-base"
                  >
                    <Download size={17} />
                    Download CV
                  </a>
                )}
              </motion.div>
            </div>

            <Portrait />
          </section>
        </main>

        {/* =====================================================
            ABOUT
        ===================================================== */}

        <section id="about" className={`${sectionPad} bg-paper`}>
          <div className="mx-auto max-w-6xl">
            <Reveal>
              <SectionLabel>01 / About</SectionLabel>
            </Reveal>

            <div className="mt-8 grid items-start gap-12 lg:grid-cols-[1.25fr_0.75fr] lg:gap-16">
              <Reveal>
                <h2 className={h2Class}>
                  From building <span className="text-plum">software</span>{" "}
                  to asking how it's{" "}
                  <span className="relative inline-block text-berry">
                    changing.
                    <Scribble className="-bottom-2 h-3" delay={0.4} />
                  </span>
                </h2>

                <div className="mt-8 max-w-2xl space-y-5 text-base leading-7 text-muted sm:text-lg sm:leading-8 text-justify hyphens-auto">
                  <p>
                    I'm doing my MASc in Electrical and Computer Engineering at
                    Queen's University, where I'm part of the{" "}
                    <a
                      href={affiliationLinks.muse}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium text-ink underline decoration-berry/40 decoration-2 underline-offset-4 hover:text-plum"
                    >
                      MUSE Lab
                    </a>
                    .
                  </p>

                  <p>
                    Most of my time goes into one question: what happens to
                    software development when AI tools and autonomous agents
                    become part of the team? I study what AI agent skills can do,
                    how they're adopted, reused, and evolve, and how developers
                    decide whether to trust and merge AI-generated contributions.
                  </p>

                  <p>
                    Before Queen's, I studied Software Engineering at the Islamic
                    University of Technology, where my research looked at
                    privacy-related information in mobile app reviews and at NLP
                    techniques for software debugging.
                  </p>

                  <p>
                    Outside of research, I still like building things, trying out
                    new tools, and poking at the places where AI, software
                    engineering, and HCI overlap.
                  </p>
                </div>
              </Reveal>

              {/* Mascot */}
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.6 }}
              >
                <Mascot />
              </motion.div>
            </div>

            <Reveal className="mt-14">
              <div className="grid overflow-hidden rounded-2xl border border-line sm:grid-cols-3">
                {[
                  { label: "Now", value: "MASc · Queen's University", tint: "bg-plum/5" },
                  { label: "Lab", value: "MUSE Lab · ECE", tint: "bg-berry/5" },
                  { label: "Based in", value: "Kingston, Ontario", tint: "bg-gold/10" },
                ].map((item, i) => (
                  <div
                    key={item.label}
                    className={`${item.tint} px-6 py-6 ${
                      i < 2 ? "border-b border-line sm:border-b-0 sm:border-r" : ""
                    }`}
                  >
                    <p className="text-xs font-medium uppercase tracking-[0.2em] text-berry">
                      {item.label}
                    </p>
                    <p className="mt-2 text-lg font-medium text-ink">{item.value}</p>
                  </div>
                ))}
              </div>
            </Reveal>
          </div>
        </section>

        {/* =====================================================
            RESEARCH
        ===================================================== */}

        <section id="research" className={`${sectionPad} bg-cream`}>
          <div className="mx-auto max-w-6xl">
            <Reveal>
              <SectionLabel>02 / Research</SectionLabel>
              <h2 className={`mt-5 ${h2Class}`}>
                What happens to software when{" "}
                <span className="text-plum">AI joins the team?</span>
              </h2>
              <p className={leadClass}>
                The questions I keep coming back to, roughly in order of how much
                of my week they take up.
              </p>
            </Reveal>

            <ol className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {researchInterests.map((interest, index) => {
                const Icon = interestIcons[index % interestIcons.length];
                return (
                  <motion.li
                    key={interest.title}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.5, delay: index * 0.05 }}
                    className="group relative overflow-hidden rounded-2xl border border-line bg-paper p-6 transition-all duration-300 hover:-translate-y-1 hover:border-plum/30 hover:shadow-[0_18px_40px_-24px_rgba(99,59,104,0.45)] sm:p-7"
                  >
                    <span
                      className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-gradient-to-br from-berry/0 to-berry/0 transition-all duration-500 group-hover:from-berry/10 group-hover:to-gold/20"
                      aria-hidden="true"
                    />
                    <div className="relative flex items-center justify-between">
                      <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-plum/10 text-plum transition-colors duration-300 group-hover:bg-fill group-hover:text-white">
                        <Icon size={20} aria-hidden="true" />
                      </span>
                      <span className="font-serif text-2xl text-line transition-colors group-hover:text-gold">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                    </div>
                    <h3 className="relative mt-4 text-xl leading-snug text-ink">
                      {interest.title}
                    </h3>
                    <p className="relative mt-2 text-sm leading-6 text-muted text-justify hyphens-auto">
                      {interest.description}
                    </p>
                  </motion.li>
                );
              })}
            </ol>

          </div>
        </section>

        {/* =====================================================
            PUBLICATIONS
        ===================================================== */}

        <section id="publications" className={`${sectionPad} bg-paper`}>
          <div className="mx-auto max-w-6xl">
            <Reveal>
              <SectionLabel>03 / Publications</SectionLabel>
              <div className="mt-5 flex flex-col justify-between gap-6 md:flex-row md:items-end">
                <div>
                  <h2 className={h2Class}>
                    Research, <span className="text-plum">written down.</span>
                  </h2>
                  <p className={leadClass}>
                    Journal articles, preprints, and datasets on software debugging,
                    privacy, and NLP.
                  </p>
                </div>

                <a
                  href={links.scholar}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-fit items-center gap-2 rounded-full border border-line bg-cream px-5 py-2.5 text-sm font-semibold text-ink transition-all hover:-translate-y-0.5 hover:border-plum/40 hover:text-plum"
                >
                  <SiGooglescholar size={15} aria-hidden="true" />
                  Google Scholar
                  <ArrowUpRight size={15} aria-hidden="true" />
                </a>
              </div>
            </Reveal>

            <PublicationList />
          </div>
        </section>

        {/* =====================================================
            PROJECTS
        ===================================================== */}

        <section id="projects" className={`${sectionPad} bg-cream`}>
          <div className="mx-auto max-w-6xl">
            <Reveal>
              <SectionLabel>04 / Projects</SectionLabel>
              <h2 className={`mt-5 ${h2Class}`}>
                Ideas turned into <span className="text-plum">things.</span>
              </h2>
              <p className={leadClass}>
                Things I built during my undergrad, from research tools to a
                hand-drawn game.
              </p>
            </Reveal>

            {/* Awards */}
            {awards.map((award) => (
              <Reveal key={award.title} className="mt-10">
                <div className="relative overflow-hidden rounded-2xl border border-gold/40 bg-paper p-6 sm:p-8">
                  <span className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-gold/15 blur-2xl" aria-hidden="true" />
                  <div className="relative flex flex-col gap-5 sm:flex-row sm:items-start">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gold-soft text-gold-ink">
                      <Trophy size={22} aria-hidden="true" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-ink">
                        Award · {award.year}
                      </p>
                      <h3 className="mt-2 text-xl leading-snug text-ink sm:text-2xl">
                        {award.title}
                      </h3>
                      <p className="mt-1 text-sm font-medium text-plum">
                        Project: {award.project}
                      </p>
                      <p className="mt-3 max-w-3xl text-sm leading-6 text-muted text-justify hyphens-auto">
                        {award.description}
                      </p>
                      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                        <p className="text-xs text-muted">Team project {award.team}.</p>
                        <ExternalLink href={award.link} className="text-sm">
                          Announcement
                        </ExternalLink>
                      </div>
                    </div>
                  </div>
                </div>
              </Reveal>
            ))}

            <Reveal className="mt-12">
              <h3 className="font-hand text-3xl text-berry">earlier builds · undergrad</h3>
            </Reveal>

            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {earlierProjects.map((project, index) => (
                <motion.article
                  key={project.title}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.5, delay: index * 0.05 }}
                  className="group rounded-2xl border border-dashed border-plum/25 bg-paper/60 p-6 transition-all duration-300 hover:border-solid hover:border-plum/30 hover:bg-paper"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">
                      {project.category}
                    </p>
                    {awards.some((award) => award.project === project.title) && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-gold-soft px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-gold-ink">
                        <Trophy size={11} aria-hidden="true" />
                        Winner
                      </span>
                    )}
                  </div>
                  <h4 className="mt-2 font-serif text-xl text-ink transition-colors group-hover:text-berry">
                    {project.title}
                  </h4>
                  <p className="mt-2 text-sm leading-6 text-muted text-justify hyphens-auto">
                    {project.description}
                  </p>
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-medium text-plum/80">
                      {project.technologies.join(" · ")}
                    </p>
                    {"link" in project && project.link && (
                      <a
                        href={project.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${project.title} on GitHub`}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-plum transition-colors hover:text-berry"
                      >
                        <FaGithub size={14} aria-hidden="true" />
                        Code
                        <ArrowUpRight size={12} aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </motion.article>
              ))}
            </div>
          </div>
        </section>

        {/* =====================================================
            EXPERIENCE
        ===================================================== */}

        <section id="experience" className={`${sectionPad} bg-paper`}>
          <div className="mx-auto max-w-6xl">
            <Reveal>
              <SectionLabel>05 / Experience</SectionLabel>
              <h2 className={`mt-5 ${h2Class}`}>
                Where software <span className="text-plum">meets people.</span>
              </h2>
            </Reveal>

            <div className="relative mt-12">
              <motion.div
                initial={{ scaleY: 0 }}
                whileInView={{ scaleY: 1 }}
                viewport={{ once: true, amount: 0.1 }}
                transition={{ duration: 1.2, ease: "easeOut" }}
                style={{ transformOrigin: "top" }}
                className="absolute left-[8px] top-2 hidden h-[calc(100%-1rem)] w-px bg-gradient-to-b from-plum via-berry/50 to-line md:block"
                aria-hidden="true"
              />

              <div className="space-y-5">
                {/* Current role */}
                <Reveal className="relative md:pl-14">
                  <div
                    className="absolute left-0 top-8 hidden h-[17px] w-[17px] rounded-full border-[3px] border-paper bg-berry shadow-[0_0_0_1px_var(--color-berry)] md:block"
                    aria-hidden="true"
                  />
                  <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-plum-deep via-fill to-[#7d2f5f] p-6 text-paper sm:p-8">
                    <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-gold/20 blur-3xl" aria-hidden="true" />
                    <div className="relative flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                      <div>
                        <div className="flex items-center gap-3">
                          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">
                            Currently · {currentRole.period}
                          </span>
                          <span className="relative flex h-2.5 w-2.5" aria-hidden="true">
                            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-gold opacity-50" />
                            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-gold" />
                          </span>
                        </div>
                        <h3 className="mt-3 text-2xl tracking-tight text-white sm:text-3xl">
                          {currentRole.role}
                        </h3>
                        <p className="mt-1 text-base text-white/85">{currentRole.organization}</p>
                      </div>
                      <span className="w-fit rounded-full border border-white/25 px-3 py-1 text-xs text-white/85">
                        {currentRole.location}
                      </span>
                    </div>

                    <ul className="relative mt-6 grid gap-x-8 gap-y-2 text-sm leading-6 text-white/90 sm:grid-cols-2">
                      {currentRole.points.map((point) => (
                        <li key={point} className="flex gap-3">
                          <span className="mt-[9px] h-1 w-3 shrink-0 rounded-full bg-gold" aria-hidden="true" />
                          {point}
                        </li>
                      ))}
                    </ul>
                  </div>
                </Reveal>

                {experiences.map((experience, index) => (
                  <motion.article
                    key={`${experience.role}-${experience.organization}`}
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{ duration: 0.5, delay: index * 0.05 }}
                    className="relative md:pl-14"
                  >
                    <div
                      className={`absolute left-[2px] top-7 hidden h-[13px] w-[13px] rounded-full border-[3px] border-paper shadow-[0_0_0_1px_var(--color-line)] md:block ${
                        index === 0 ? "bg-fill" : "bg-muted/60"
                      }`}
                      aria-hidden="true"
                    />
                    <div className="group rounded-2xl border border-line bg-cream p-6 transition-all duration-300 hover:border-plum/25 hover:bg-paper hover:shadow-[0_18px_40px_-28px_rgba(99,59,104,0.45)] sm:p-7">
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-berry">
                            {experience.period}
                          </p>
                          <h3 className="mt-2 text-xl tracking-tight text-ink transition-colors group-hover:text-plum sm:text-2xl">
                            {experience.role}
                          </h3>
                          <p className="mt-1 text-sm font-medium text-muted">
                            {experience.organization}
                          </p>
                        </div>
                        <span className="w-fit rounded-full border border-line px-3 py-1 text-xs text-muted">
                          {experience.location}
                        </span>
                      </div>
                      <p className="mt-4 max-w-3xl text-sm leading-6 text-muted text-justify hyphens-auto">
                        {experience.description}
                      </p>
                      <div className="mt-4 flex flex-wrap gap-2">
                        {experience.tags.map((tag) => (
                          <Tag key={tag}>{tag}</Tag>
                        ))}
                      </div>
                    </div>
                  </motion.article>
                ))}
              </div>
            </div>

            {/* Skills */}
            <Reveal className="mt-16">
              <h3 className="text-2xl tracking-tight text-ink sm:text-3xl">
                Things I <span className="text-berry">work with</span>
              </h3>
            </Reveal>

            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {skills.map((group, index) => {
                const accents = [
                  "border-t-plum",
                  "border-t-berry",
                  "border-t-gold",
                  "border-t-teal",
                  "border-t-plum-light",
                ];
                return (
                  <motion.div
                    key={group.group}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{ duration: 0.5, delay: index * 0.05 }}
                    className={`rounded-2xl border border-line border-t-4 bg-cream p-6 ${accents[index % accents.length]} ${
                      index === 0 ? "lg:row-span-2" : ""
                    }`}
                  >
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-plum">
                      {group.group}
                    </p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {group.items.map((item) => (
                        <span
                          key={item}
                          className="rounded-full border border-line bg-paper px-3 py-1 text-xs text-muted transition-colors hover:border-plum/40 hover:bg-fill hover:text-white"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>

        {/* =====================================================
            EDUCATION
        ===================================================== */}

        <section id="education" className={`${sectionPad} bg-cream`}>
          <div className="mx-auto max-w-6xl">
            <Reveal>
              <SectionLabel>06 / Education</SectionLabel>
              <h2 className={`mt-5 ${h2Class}`}>
                From <span className="text-plum">software engineering</span> to
                research.
              </h2>
            </Reveal>

            <div className="mt-12 grid gap-5 lg:grid-cols-2">
              {/* Queen's */}
              <Reveal>
                <div className="relative h-full overflow-hidden rounded-2xl border border-plum/20 bg-paper p-6 sm:p-8">
                  <span className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-plum/5" aria-hidden="true" />
                  <div className="relative flex flex-wrap items-center gap-3">
                    <span className="rounded-full bg-fill px-3 py-1 text-xs font-semibold uppercase tracking-[0.15em] text-white">
                      Current
                    </span>
                    <span className="text-xs text-muted">Sep 2026 — Present</span>
                  </div>

                  <h3 className="relative mt-4 text-2xl leading-tight tracking-tight text-ink sm:text-3xl">
                    MASc in Electrical &amp; Computer Engineering
                  </h3>
                  <p className="mt-2 text-base font-medium text-plum">
                    Queen's University · Kingston, Ontario
                  </p>

                  <dl className="mt-5 space-y-2 text-sm text-muted">
                    <div className="flex flex-wrap gap-x-2">
                      <dt className="font-medium text-ink">Lab:</dt>
                      <dd>MUSE Lab — Moving Intelligent User-Centric Software Engineering</dd>
                    </div>
                  </dl>

                  <div className="mt-6 border-t border-line pt-5">
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-berry">
                      Relevant coursework
                    </p>
                    <ul className="mt-3 space-y-2">
                      {coursework.map((course) => (
                        <li key={course.code} className="flex items-start gap-3 text-sm">
                          <span className="mt-0.5 w-20 shrink-0 rounded-md bg-plum/10 px-2 py-0.5 text-center text-xs font-semibold text-plum">
                            {course.code}
                          </span>
                          <span>
                            <span className="text-ink">{course.name}</span>
                            {academicProjects
                              .filter((project) => project.course.startsWith(course.code))
                              .map((project) => (
                                <span key={project.title} className="mt-0.5 block text-xs leading-5 text-muted">
                                  Course project: {project.title}
                                </span>
                              ))}
                          </span>
                        </li>
                      ))}
                    </ul>
                    <p className="mt-4 text-sm leading-6 text-muted text-justify hyphens-auto">
                      A mix that mirrors my interests: software engineering, AI,
                      and human-centered computing.
                    </p>
                  </div>
                </div>
              </Reveal>

              {/* IUT */}
              <Reveal delay={0.08}>
                <div className="relative h-full overflow-hidden rounded-2xl border border-line bg-paper p-6 sm:p-8">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-berry">
                    2019 — 2024
                  </p>
                  <h3 className="mt-4 text-2xl leading-tight tracking-tight text-ink sm:text-3xl">
                    B.Sc. in Software Engineering
                  </h3>
                  <p className="mt-2 text-base font-medium text-muted">
                    Islamic University of Technology (IUT) · Bangladesh
                  </p>

                  <div className="mt-6 inline-flex items-baseline gap-2 rounded-xl bg-gold-soft px-4 py-3">
                    <span className="font-serif text-3xl text-ink">3.86</span>
                    <span className="text-sm text-gold-ink">/ 4.00 CGPA</span>
                  </div>

                  <dl className="mt-5 space-y-2 text-sm text-muted">
                    <div className="flex flex-wrap gap-x-2">
                      <dt className="font-medium text-ink">Department:</dt>
                      <dd>Computer Science and Engineering</dd>
                    </div>
                    <div className="flex flex-wrap gap-x-2">
                      <dt className="font-medium text-ink">Thesis:</dt>
                      <dd>Privacy concerns in mobile app reviews (became SENSOR)</dd>
                    </div>
                  </dl>
                </div>
              </Reveal>
            </div>

            {/* Affiliations */}
            <Reveal className="mt-5">
              <div className="grid gap-6 rounded-2xl border border-line bg-paper p-6 sm:grid-cols-2 sm:p-8">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-plum">
                    Current affiliations
                  </p>
                  <ul className="mt-3 space-y-2 text-sm">
                    <li><ExternalLink href={affiliationLinks.queens}>Queen's University</ExternalLink></li>
                    <li><ExternalLink href={affiliationLinks.ece}>Department of Electrical and Computer Engineering</ExternalLink></li>
                    <li><ExternalLink href={affiliationLinks.muse}>MUSE Lab</ExternalLink></li>
                  </ul>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">
                    Previously
                  </p>
                  <ul className="mt-3 space-y-2 text-sm">
                    <li><ExternalLink href={affiliationLinks.iut}>Islamic University of Technology</ExternalLink></li>
                    <li><ExternalLink href={affiliationLinks.iutCse}>Department of Computer Science and Engineering</ExternalLink></li>
                    <li className="text-muted">Software Engineering Program</li>
                  </ul>
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* =====================================================
            CONTACT — dark plum
        ===================================================== */}

        <section
          id="contact"
          className={`${sectionPad} relative overflow-hidden bg-plum-deep text-cream`}
        >
          <div className="pointer-events-none absolute inset-0" aria-hidden="true">
            <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-berry/30 blur-3xl" />
            <div className="absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-gold/15 blur-3xl" />
            <div className="absolute inset-0 bg-[radial-gradient(circle,rgba(246,243,238,0.08)_1px,transparent_1px)] [background-size:22px_22px]" />
          </div>

          <div className="relative mx-auto max-w-6xl">
            <Reveal>
              <SectionLabel light>07 / Contact</SectionLabel>
              <h2 className="mt-5 max-w-3xl text-3xl leading-[1.1] tracking-tight text-white sm:text-4xl lg:text-[48px]">
                Have a question?
                <br />
                <span className="relative inline-block text-gold">
                  I probably have one too.
                  <Scribble className="-bottom-3 h-4" delay={0.5} color="var(--color-berry)" />
                </span>
              </h2>
              <p className="mt-7 max-w-2xl text-base leading-7 text-white/80 sm:text-lg sm:leading-8 text-justify hyphens-auto">
                If you're curious about my research, want to talk about AI agents
                and software engineering, or just want to say hello, I'd love to
                hear from you.
              </p>
            </Reveal>

            {links.emails.length > 0 && (
              <Reveal delay={0.05} className="mt-10">
                <div className="grid gap-3 sm:grid-cols-2 lg:max-w-3xl">
                  {links.emails.map((email) => (
                    <EmailCard key={email.address} {...email} />
                  ))}
                </div>
              </Reveal>
            )}

            {socialLinks.length > 0 && (
              <Reveal delay={0.1} className="mt-4">
                <div className="flex flex-wrap gap-3">
                  {socialLinks
                    .filter((link) => link.label !== "Email")
                    .map((link) => (
                    <a
                      key={link.label}
                      href={link.href}
                      {...(link.external
                        ? { target: "_blank", rel: "noopener noreferrer" }
                        : {})}
                      className="group inline-flex items-center gap-3 rounded-full border border-white/20 bg-white/5 px-5 py-3 text-sm font-semibold text-white backdrop-blur transition-all hover:-translate-y-0.5 hover:border-gold hover:bg-gold hover:text-plum-deep"
                    >
                      <span className="text-gold transition-colors group-hover:text-plum-deep">{link.icon}</span>
                      {link.label}
                      <ArrowUpRight size={15} className="opacity-60" aria-hidden="true" />
                    </a>
                  ))}
                </div>
              </Reveal>
            )}

            <Reveal delay={0.2} className="mt-10 flex items-center gap-3 text-sm text-white/75">
              <span className="relative flex h-2.5 w-2.5" aria-hidden="true">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-gold opacity-50" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-gold" />
              </span>
              Currently researching, building, and learning in Kingston.
            </Reveal>

            <footer className="mt-16 border-t border-white/15 pt-6">
              <div className="flex flex-col gap-3 text-xs text-white/70 sm:flex-row sm:items-center sm:justify-between">
                <p>© {new Date().getFullYear()} Labiba Farah</p>
                <p className="font-hand text-lg text-white/80">
                  built with curiosity &amp; a little bit of caffeine · psst, try typing “one more question”
                </p>
                <a
                  href="#home"
                  className="inline-flex w-fit items-center gap-1.5 rounded-full border border-white/20 px-3 py-1.5 text-white/80 transition-colors hover:border-gold hover:text-gold"
                >
                  <ArrowUp size={13} aria-hidden="true" />
                  back to top
                </a>
              </div>
            </footer>
          </div>
        </section>
      </div>
      <EasterEgg />
      <Analytics />
    </MotionConfig>
  );
}

export default App;
