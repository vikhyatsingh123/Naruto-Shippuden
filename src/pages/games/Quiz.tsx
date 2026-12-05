import { useCallback, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft } from "lucide-react";
import { Ask } from "../../features/games/quiz/Ask";
import { questions, type Option } from "../../features/games/quiz/data";
import { IntroForm } from "../../features/games/quiz/IntroForm";
import { outcome as score, type Outcome, type Profile } from "../../features/games/quiz/engine";
import { Result } from "../../features/games/quiz/Result";
import { Scan } from "../../features/games/quiz/Scan";
import { useTitle } from "../../hooks/useTitle";

type Stage = "intro" | "ask" | "scan" | "result";

const ease = [0.7, 0, 0.2, 1] as const;

export function Quiz() {
  useTitle("Which shinobi are you?");
  const [stage, setStage] = useState<Stage>("intro");
  const [profile, setProfile] = useState<Profile | null>(null);
  const [answers, setAnswers] = useState<Option[]>([]);
  const [result, setResult] = useState<Outcome | null>(null);

  const answer = useCallback(
    (o: Option) => {
      const next = [...answers, o];
      if (next.length >= questions.length && profile) {
        setAnswers(next);
        setResult(score(profile, next));
        setStage("scan");
      } else setAnswers(next);
    },
    [answers, profile],
  );

  const back = useCallback(() => {
    if (answers.length === 0) setStage("intro");
    else setAnswers((a) => a.slice(0, -1));
  }, [answers.length]);

  const restart = () => {
    setAnswers([]);
    setResult(null);
    setStage("intro");
  };

  const done = useCallback(() => setStage("result"), []);

  return (
    <section className="mx-auto min-h-svh max-w-360 px-5 pb-28 pt-28 md:px-10 md:pt-36">
      <Link to="/game" className="label group mb-10 inline-flex items-center gap-2 text-mute hover:text-paper">
        <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-1" />
        All games
      </Link>

      <AnimatePresence mode="wait">
        {stage === "intro" && (
          <motion.div key="intro" exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.3 }} className="grid gap-14 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
            <div>
              <p className="label mb-4 flex items-center gap-3 text-mute">
                <span className="h-px w-10 bg-leaf" />
                Personality test
              </p>
              <h1 className="font-brush text-[clamp(3rem,7vw,6rem)] leading-[0.95] text-paper">
                <span className="block overflow-hidden pb-2">
                  <motion.span className="block" initial={{ y: "110%" }} animate={{ y: 0 }} transition={{ duration: 0.8, ease, delay: 0.1 }}>
                    Which shinobi
                  </motion.span>
                </span>
                <span className="block overflow-hidden pb-2 text-leaf">
                  <motion.span className="block" initial={{ y: "110%" }} animate={{ y: 0 }} transition={{ duration: 0.8, ease, delay: 0.25 }}>
                    are you?
                  </motion.span>
                </span>
              </h1>
              <p className="mt-6 max-w-md text-lg leading-relaxed text-paper-2">Tell us a few things about yourself, answer eight quick questions, and we will find the character you are closest to. Nothing is saved or sent anywhere.</p>
              <span aria-hidden className="mt-10 block font-kanji text-[10rem] leading-none text-paper/6">
                鏡
              </span>
            </div>
            <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.3 }}>
              <IntroForm
                onStart={(p) => {
                  setProfile(p);
                  setAnswers([]);
                  setStage("ask");
                }}
              />
            </motion.div>
          </motion.div>
        )}

        {stage === "ask" && (
          <motion.div key={`ask-${answers.length}`} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} transition={{ duration: 0.35 }}>
            <Ask step={answers.length} onAnswer={answer} onBack={back} />
          </motion.div>
        )}

        {stage === "scan" && profile && (
          <motion.div key="scan" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <Scan name={profile.name} onDone={done} />
          </motion.div>
        )}

        {stage === "result" && profile && result && (
          <motion.div key="result" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <Result profile={profile} outcome={result} onRestart={restart} />
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
