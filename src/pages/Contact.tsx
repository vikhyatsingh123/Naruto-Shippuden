import { useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, ArrowUpRight, Check, Copy, Mail, MessageSquare, RotateCcw } from "lucide-react";
import clsx from "clsx";
import { SocialIcon } from "../components/SocialIcon";
import { contactEmail, repoUrl, socials } from "../data/site";
import { useTitle } from "../hooks/useTitle";

const ease = [0.7, 0, 0.2, 1] as const;

const topics = [
  { key: "hi", label: "Say hi", subject: "Hello from the Naruto site", hint: "Dattebayo…" },
  { key: "bug", label: "Report a bug", subject: "Bug report", hint: "What did you click, and what happened instead? The page and your browser help." },
  { key: "add", label: "Add a character", subject: "New character", hint: "Their name, which side they are on, a short bio, and a link to a portrait." },
  { key: "fix", label: "Fix a bio", subject: "Correction", hint: "Which character, the sentence that is wrong, and what it should say." },
  { key: "rating", label: "Dispute a rating", subject: "Power rating", hint: "Which character and stat, what you would change it to, and why." },
] as const;

const tips = [
  ["Wrong fact?", "Quote the sentence and say what it should be. Fixes ship faster that way."],
  ["Missing character?", "Send their name, side and a portrait link. A 720px-wide WebP is ideal."],
  ["Found a bug?", "Tell us the page, your device and browser, and what you expected to see."],
  ["Want to code it yourself?", "Skip the email and open a pull request. The About page has the steps."],
];

export function Contact() {
  useTitle("Contact");
  const [topic, setTopic] = useState<(typeof topics)[number]["key"]>("hi");
  const [subject, setSubject] = useState<string>(topics[0].subject);
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);
  const [copied, setCopied] = useState(false);

  const current = topics.find((t) => t.key === topic)!;

  const pick = (key: (typeof topics)[number]["key"]) => {
    const next = topics.find((t) => t.key === key)!;
    // Only overwrite the subject if the visitor has not written their own.
    if (!subject.trim() || topics.some((t) => t.subject === subject)) setSubject(next.subject);
    setTopic(key);
  };

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const get = (key: string) => String(data.get(key) ?? "").trim();
    const body = `${get("message")}\n\n${get("name")}\n${get("email")}`;
    window.location.href = `mailto:${contactEmail}?subject=${encodeURIComponent(get("subject") || current.subject)}&body=${encodeURIComponent(body)}`;
    setSent(true);
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(contactEmail);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard unavailable */
    }
  };

  return (
    <>
      <section className="relative overflow-hidden">
        <div className="mx-auto grid max-w-360 gap-16 px-5 pb-24 pt-32 md:grid-cols-2 md:px-10 md:pt-44">
          <div>
            <p className="label mb-4 flex items-center gap-3 text-mute">
              <span className="h-px w-10 bg-leaf" />
              Contact
            </p>
            <motion.h1 className="font-brush text-[clamp(3rem,8vw,6.5rem)] leading-[0.92] text-paper" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease, delay: 0.15 }}>
              Send a toad.
            </motion.h1>
            <p className="mt-6 max-w-md text-lg leading-relaxed text-paper-2">Found a wrong bio, want a character added, or just want to talk about the Pain arc? Pick a topic, write it here, and it opens in your mail app, ready to send.</p>

            <div className="mt-10" role="radiogroup" aria-label="Topic">
              <p className="label mb-3 text-mute">What is it about?</p>
              <div className="flex flex-wrap gap-2">
                {topics.map((t) => (
                  <button key={t.key} type="button" role="radio" aria-checked={topic === t.key} onClick={() => pick(t.key)} className={clsx("relative border px-4 py-2.5 font-display text-lg font-semibold uppercase tracking-wide transition-colors", topic === t.key ? "border-leaf text-ink" : "border-line text-paper-2 hover:border-paper/40 hover:text-paper")}>
                    {topic === t.key && <motion.span layoutId="topic-pill" className="absolute inset-0 bg-leaf" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
                    <span className="relative">{t.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <AnimatePresence mode="wait">
              {sent ? (
                <motion.div key="sent" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-10 max-w-xl border border-line bg-ink-2 p-7">
                  <motion.span className="grid size-12 place-items-center rounded-full bg-leaf text-ink" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 380, damping: 14 }}>
                    <Check className="size-6" />
                  </motion.span>
                  <p className="mt-5 font-brush text-4xl text-paper">Your mail app should be open.</p>
                  <p className="mt-2 text-paper-2">Everything is filled in, so just press send. If nothing opened, copy the address and write from anywhere.</p>
                  <div className="mt-6 flex flex-wrap gap-3">
                    <button type="button" onClick={copy} className="label sweep inline-flex h-11 items-center gap-2 bg-leaf px-5 text-[0.72rem] text-ink hover:text-paper">
                      {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
                      {copied ? "Copied" : contactEmail}
                    </button>
                    <button type="button" onClick={() => setSent(false)} className="label inline-flex h-11 items-center gap-2 border border-line px-5 text-[0.72rem] text-paper-2 transition-colors hover:border-paper/40 hover:text-paper">
                      <RotateCcw className="size-4" /> Write another
                    </button>
                  </div>
                </motion.div>
              ) : (
                <motion.form key="form" onSubmit={submit} className="mt-10 max-w-xl space-y-8" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.6, delay: 0.2 }}>
                  <div className="grid gap-8 sm:grid-cols-2">
                    <Field name="name" label="Your name" autoComplete="name" required />
                    <Field name="email" label="Email" type="email" autoComplete="email" required />
                  </div>
                  <Field name="subject" label="Subject" value={subject} onChange={(e) => setSubject(e.target.value)} />
                  <label className="group block">
                    <span className="flex items-center justify-between">
                      <span className="label text-mute transition-colors group-focus-within:text-leaf">Message</span>
                      <span className={clsx("label text-[0.6rem] tabular-nums", message.length > 900 ? "text-blood" : "text-mute")}>{message.length} / 1000</span>
                    </span>
                    <textarea
                      name="message"
                      required
                      rows={5}
                      maxLength={1000}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      className="mt-2 block w-full resize-none border-b border-line bg-transparent py-2 text-lg text-paper transition-[border-color,box-shadow] placeholder:text-mute/60 focus:border-leaf focus:shadow-[0_1px_0_0_var(--color-leaf)] focus:outline-none"
                      placeholder={current.hint}
                    />
                  </label>
                  <div className="flex flex-wrap items-center gap-6">
                    <button type="submit" className="label sweep group inline-flex h-12 items-center gap-3 bg-leaf px-7 text-[0.8rem] text-ink transition-[gap] hover:gap-5 hover:text-paper">
                      Open in mail app
                      <ArrowRight className="size-4" />
                    </button>
                    <p className="text-sm text-mute">
                      Or write to{" "}
                      <a href={`mailto:${contactEmail}`} className="text-paper underline underline-offset-4">
                        {contactEmail}
                      </a>
                    </p>
                  </div>
                </motion.form>
              )}
            </AnimatePresence>
          </div>

          <div className="relative hidden min-h-140 md:block">
            <motion.div className="absolute right-0 top-1/2 aspect-square w-[88%] -translate-y-1/2 rounded-full bg-leaf" initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 1, ease, delay: 0.2 }}>
              <div className="halftone absolute inset-0 rounded-full text-ink/25" />
            </motion.div>
            <span aria-hidden className="absolute left-0 top-6 font-kanji text-[10rem] leading-none text-paper/6">
              文
            </span>
            <motion.img src="/images/hero/contact-naruto.webp" alt="" className="absolute bottom-0 right-[4%] w-[92%] object-contain drop-shadow-[0_30px_40px_rgba(0,0,0,0.5)]" initial={{ y: 80, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 1, ease, delay: 0.35 }} />
          </div>
        </div>
      </section>

      <section className="border-t border-line bg-ink-2">
        <div className="mx-auto grid max-w-360 gap-12 px-5 py-20 md:px-10 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:py-28">
          <div>
            <p className="label mb-3 flex items-center gap-3 text-mute">
              <span className="h-px w-10 bg-leaf" />
              Other ways in
            </p>
            <h2 className="mb-8 font-brush text-4xl text-paper md:text-5xl">Pick whichever is easiest.</h2>
            <ul className="border-t border-line">
              <Way icon={<Mail className="size-5" />} title="Email" detail={contactEmail} action={<CopyButton onCopy={copy} copied={copied} />} href={`mailto:${contactEmail}`} />
              <Way icon={<MessageSquare className="size-5" />} title="GitHub issue" detail="Public, so others can see the fix land" href={`${repoUrl}/issues/new`} external />
              {socials.map((s) => (
                <Way key={s.name} icon={<SocialIcon name={s.name} className="size-5" />} title={s.label} detail={s.handle} href={s.href} external />
              ))}
            </ul>
            <p className="mt-6 max-w-md text-sm leading-relaxed text-mute">This is a fan project maintained in spare time, so replies can take a few days. Bug reports and corrections get looked at first.</p>
          </div>

          <div>
            <p className="label mb-3 flex items-center gap-3 text-mute">
              <span className="h-px w-10 bg-leaf" />
              What helps
            </p>
            <h2 className="mb-8 font-brush text-4xl text-paper md:text-5xl">Say it so we can act on it.</h2>
            <ul className="space-y-0 border-t border-line">
              {tips.map(([title, text], i) => (
                <motion.li key={title} className="grid grid-cols-[2.5rem_1fr] gap-4 border-b border-line py-5" initial={{ opacity: 0, x: 24 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08, duration: 0.5 }}>
                  <span className="font-brush text-4xl leading-none text-leaf">{i + 1}</span>
                  <div>
                    <h3 className="font-display text-xl font-bold uppercase text-paper">{title}</h3>
                    <p className="mt-1 text-paper-2">{text}</p>
                  </div>
                </motion.li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}

function Field({ label, ...props }: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="group block">
      <span className="label text-mute transition-colors group-focus-within:text-leaf">{label}</span>
      <span className="relative mt-2 block">
        <input {...props} className="peer block w-full border-b border-line bg-transparent py-2 text-lg text-paper focus:outline-none" />
        <span className="absolute bottom-0 left-0 h-0.5 w-full origin-left scale-x-0 bg-leaf transition-transform duration-500 ease-snap peer-focus:scale-x-100" />
      </span>
    </label>
  );
}

function Way({ icon, title, detail, href, external, action }: { icon: React.ReactNode; title: string; detail: string; href: string; external?: boolean; action?: React.ReactNode }) {
  return (
    <li className="group relative flex items-center gap-5 border-b border-line py-5 transition-transform duration-300 hover:translate-x-2">
      <span className="grid size-11 shrink-0 place-items-center border border-line transition-colors group-hover:border-leaf group-hover:bg-leaf group-hover:text-ink">{icon}</span>
      <a href={href} target={external ? "_blank" : undefined} rel={external ? "noreferrer" : undefined} className="min-w-0 flex-1 after:absolute after:inset-0">
        <span className="block font-display text-2xl font-bold uppercase leading-tight text-paper">{title}</span>
        <span className="block truncate text-sm text-mute">{detail}</span>
      </a>
      <span className="relative z-10">{action ?? <ArrowUpRight className="size-5 text-mute transition-[color,transform] group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-leaf" />}</span>
    </li>
  );
}

function CopyButton({ onCopy, copied }: { onCopy: () => void; copied: boolean }) {
  return (
    <button type="button" onClick={onCopy} aria-label="Copy email address" className="label inline-flex h-9 items-center gap-2 border border-line px-3 text-[0.65rem] text-paper-2 transition-colors hover:border-leaf hover:text-leaf">
      {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
      {copied ? "Copied" : "Copy"}
    </button>
  );
}
