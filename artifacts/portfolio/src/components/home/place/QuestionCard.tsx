import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ArrowUpRight, Check, RotateCw, X } from "lucide-react";
import { Card } from "@/components/Card";
import { PINGO, SIGN_QUESTIONS, type SignName } from "./questions";

const FACES = { asking: "/pingo/happy.webp", right: "/pingo/celebrate.webp", wrong: "/pingo/crying.webp" };
type Face = keyof typeof FACES;

const LETTERS = ["A", "B", "C", "D"];
const CONFETTI = Array.from({ length: 16 }, (_, i) => ({
  left: `${(i * 37) % 100}%`,
  color: ["#ff6542", "#2f7de0", "#16935b", "#c13aa0"][i % 4],
  delay: `${(i % 5) * 60}ms`,
}));

/**
 * A question of Pingo Estudos to answer right here: a sign of the official driving test, planted in the snow, and
 * Pingo, a paper puppet on a stick, who turns around with another face for a right answer and for a wrong one.
 */
export function QuestionCard() {
  const { t, i18n } = useTranslation("home");
  const lang = i18n.language?.startsWith("en") ? "en" : "pt";
  const [turn, setTurn] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  // The puppet has two sides: it shows one while the other one gets the next face.
  const [sides, setSides] = useState<[Face, Face]>(["asking", "right"]);
  const [halfTurns, setHalfTurns] = useState(0);

  const question = SIGN_QUESTIONS[turn % SIGN_QUESTIONS.length];
  const answered = picked !== null;
  const correct = picked === question.right;

  const show = (face: Face) => {
    if (sides[halfTurns % 2] === face) return;
    setSides(halfTurns % 2 ? [face, sides[1]] : [sides[0], face]);
    setHalfTurns((n) => n + 1);
  };
  const answer = (i: number) => {
    if (answered) return;
    setPicked(i);
    show(i === question.right ? "right" : "wrong");
  };
  const another = () => {
    setPicked(null);
    setTurn((n) => n + 1);
    show("asking");
  };

  return (
    <Card className="h-full" glowColor="47, 125, 224">
      <div className="quiz" data-answer={answered ? (correct ? "right" : "wrong") : undefined}>
        <span aria-hidden className="quiz-snow" />
        <div className="quiz-scene" aria-hidden="true">
          <div key={turn} className="quiz-sign">
            <Sign name={question.sign} />
          </div>
          <div className="quiz-pingo">
            <div className="quiz-puppet" style={{ transform: `rotateY(${halfTurns * 180}deg)` }}>
              {sides.map((face, i) => (
                <img key={i} src={FACES[face]} alt="" draggable={false} className={i ? "quiz-back" : undefined} />
              ))}
            </div>
          </div>
        </div>

        <div className="quiz-words">
          <h2 className="quiz-asks">{question.asks[lang]}</h2>
          <ul className="quiz-options">
            {question.options.map((option, i) => {
              const state = !answered ? undefined : i === question.right ? "right" : i === picked ? "wrong" : "other";
              return (
                <li key={option.pt}>
                  <button type="button" onClick={() => answer(i)} aria-disabled={answered} data-state={state} className="quiz-option">
                    <span aria-hidden className="quiz-letter">
                      {state === "right" ? <Check size={12} strokeWidth={3.5} /> : state === "wrong" ? <X size={12} strokeWidth={3.5} /> : LETTERS[i]}
                    </span>
                    <span>{option[lang]}</span>
                  </button>
                </li>
              );
            })}
          </ul>
          <div className="quiz-foot">
            <p role="status" className="min-w-0">
              {answered ? (
                <b>{t(correct ? "place.quiz.right" : "place.quiz.wrong", { letter: LETTERS[question.right] })}</b>
              ) : (
                t("place.quiz.official")
              )}
            </p>
            {answered && (
              <button type="button" onClick={another} className="quiz-again">
                <RotateCw size={11} strokeWidth={3} aria-hidden /> {t("place.quiz.another")}
              </button>
            )}
            <a href={PINGO.url} target="_blank" rel="noreferrer" className="quiz-go">
              <span className="quiz-count">{t("place.quiz.count", { number: PINGO.cnh.toLocaleString(lang === "en" ? "en-US" : "pt-BR") })}</span> Pingo Estudos <ArrowUpRight size={12} strokeWidth={2.6} aria-hidden />
            </a>
          </div>
        </div>
        {correct && (
          <span key={turn} aria-hidden className="quiz-confetti">
            {CONFETTI.map(({ left, color, delay }, i) => <i key={i} style={{ left, background: color, animationDelay: delay }} />)}
          </span>
        )}
      </div>
    </Card>
  );
}

/** The signs, drawn after the ones of the Brazilian traffic code. */
function Sign({ name }: { name: SignName }) {
  return (
    <svg viewBox="0 0 120 190">
      <path d="M56 100h8v90h-8z" fill="#8a94a6" />
      <path d="M56 100h3v90h-3z" fill="#b9c1ce" />
      <rect x="18" y="18" width="84" height="84" rx="10" transform="rotate(45 60 60)" fill="#ffc91f" />
      <rect x="23" y="23" width="74" height="74" rx="7" transform="rotate(45 60 60)" fill="none" stroke="#1c1633" strokeWidth="5" />
      {name === "trafficLight" && (
        <>
          <rect x="48" y="28" width="24" height="64" rx="2" fill="#1c1633" />
          <circle className="quiz-light" cx="60" cy="39.5" r="8.5" fill="#ff3b3f" />
          <circle className="quiz-light" cx="60" cy="60" r="8.5" fill="#ffd21f" />
          <circle className="quiz-light" cx="60" cy="80.5" r="8.5" fill="#19b45c" />
        </>
      )}
      {name === "bump" && <path d="M24 60h16q20-20 40 0h16v9H24z" fill="#1c1633" />}
      {name === "downhill" && (
        <>
          <path d="M34 78L86 48v30z" fill="#1c1633" />
          <g transform="rotate(-30 60 50)" fill="#1c1633">
            <path d="M38 52v-7l5-1 5-9h16l7 9h11v8z" />
            <circle cx="47" cy="52" r="5" stroke="#ffc91f" strokeWidth="2" />
            <circle cx="73" cy="52" r="5" stroke="#ffc91f" strokeWidth="2" />
          </g>
        </>
      )}
    </svg>
  );
}
