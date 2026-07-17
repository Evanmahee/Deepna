"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { ArrowRight, Send, Sparkles } from "lucide-react";
import { triggerMotionHaptic } from "@/lib/motion-haptics";
import {
  COACH_ADVANCE_ACK,
  URGE_COACH_DONE_STEP,
  URGE_COACH_STILL_STRONG_STEP,
  buildUrgeCoachSteps,
  coachReplyToUserMessage,
  parseUrgeCoachUserIntent,
  type UrgeCoachStep,
} from "@/lib/urge-coach-script";

type ChatBubble = {
  id: string;
  role: "coach" | "user";
  text: string;
  subtext?: string;
};

type UrgeCoachFlowProps = {
  counterLabel: string;
  onFinished?: () => void;
};

function stepToBubble(step: UrgeCoachStep): ChatBubble {
  return { id: step.id, role: "coach", text: step.text, subtext: step.subtext };
}

export function UrgeCoachFlow({ counterLabel, onFinished }: UrgeCoachFlowProps) {
  const steps = useMemo(() => buildUrgeCoachSteps(counterLabel), [counterLabel]);
  const [stepIndex, setStepIndex] = useState(0);
  const [bubbles, setBubbles] = useState<ChatBubble[]>(() => [stepToBubble(steps[0]!)]);
  const [finished, setFinished] = useState(false);
  const [draft, setDraft] = useState("");
  const [msgCount, setMsgCount] = useState(0);
  const chatsOnStepRef = useRef(0);
  const listRef = useRef<HTMLUListElement>(null);

  const currentStep = steps[stepIndex];
  const progress = Math.min(
    100,
    Math.round(((stepIndex + (finished ? 1 : 0)) / steps.length) * 100),
  );

  useEffect(() => {
    chatsOnStepRef.current = 0;
  }, [stepIndex]);

  useEffect(() => {
    listRef.current?.lastElementChild?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [bubbles]);

  function pushBubbles(...next: ChatBubble[]) {
    setBubbles((prev) => {
      const out = [...prev];
      for (const bubble of next) {
        const lastCoach = [...out].reverse().find((b) => b.role === "coach");
        if (bubble.role === "coach" && lastCoach?.text === bubble.text) continue;
        out.push(bubble);
      }
      return out;
    });
  }

  function finishCoach() {
    triggerMotionHaptic("success");
    pushBubbles(stepToBubble(URGE_COACH_DONE_STEP));
    setFinished(true);
    onFinished?.();
  }

  function handleStillStrong() {
    triggerMotionHaptic("light");
    pushBubbles(stepToBubble(URGE_COACH_STILL_STRONG_STEP));
    setFinished(true);
    onFinished?.();
  }

  function advanceToIndex(nextIndex: number, ack?: string) {
    if (ack) {
      pushBubbles({ id: `ack-${msgCount}`, role: "coach", text: ack });
    }
    if (nextIndex >= steps.length) {
      finishCoach();
      return;
    }
    triggerMotionHaptic("selection");
    const next = steps[nextIndex]!;
    setStepIndex(nextIndex);
    pushBubbles(stepToBubble(next));
  }

  function advance() {
    if (finished || !currentStep || currentStep.id === "check") return;
    advanceToIndex(stepIndex + 1, COACH_ADVANCE_ACK);
  }

  function handleUserMessage(raw: string) {
    const text = raw.trim();
    if (!text || finished || !currentStep) return;

    const userId = `user-${msgCount}`;
    setMsgCount((n) => n + 1);
    setDraft("");

    const turnOnStep = chatsOnStepRef.current;
    chatsOnStepRef.current += 1;

    const intent = parseUrgeCoachUserIntent(text, currentStep.id);
    const reply = coachReplyToUserMessage(
      currentStep.id,
      text,
      counterLabel,
      turnOnStep,
    );

    pushBubbles({ id: userId, role: "user", text });

    if (intent === "better" && currentStep.id === "check") {
      pushBubbles({ id: `reply-${userId}`, role: "coach", text: reply });
      finishCoach();
      return;
    }

    if (intent === "still_strong" && currentStep.id === "check") {
      pushBubbles({ id: `reply-${userId}`, role: "coach", text: reply });
      handleStillStrong();
      return;
    }

    if (intent === "advance" && currentStep.id !== "check") {
      advanceToIndex(stepIndex + 1, COACH_ADVANCE_ACK);
      return;
    }

    pushBubbles({ id: `reply-${userId}`, role: "coach", text: reply });
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    handleUserMessage(draft);
  }

  if (!currentStep && !finished) return null;

  const isCheckStep = !finished && currentStep?.id === "check";

  return (
    <div className="flex flex-col rounded-2xl border border-white/10 bg-black/20">
      <div className="border-b border-white/8 px-3 py-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-primary">
            <Sparkles className="h-3.5 w-3.5" />
            <span className="text-xs font-medium">Coach</span>
          </div>
          <span className="text-xs text-muted">{progress}%</span>
        </div>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-primary transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <ul
        ref={listRef}
        className="flex max-h-[min(36vh,280px)] min-h-[180px] flex-col gap-2.5 overflow-y-auto px-3 py-3"
        aria-live="polite"
      >
        {bubbles.map((bubble, i) => (
          <li
            key={`${bubble.id}-${i}`}
            className={`flex ${bubble.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[85%] rounded-2xl px-3 py-2 ${
                bubble.role === "user"
                  ? "rounded-tr-sm bg-primary/25 text-white"
                  : "rounded-tl-sm border border-white/8 bg-white/6 text-white"
              }`}
            >
              <p className="text-[0.8125rem] leading-relaxed">{bubble.text}</p>
              {bubble.subtext ? (
                <p className="mt-1 text-xs leading-relaxed text-muted">{bubble.subtext}</p>
              ) : null}
            </div>
          </li>
        ))}
      </ul>

      {!finished ? (
        <div className="shrink-0 border-t border-white/8 p-3">
          <form onSubmit={handleSubmit} className="flex items-center gap-2">
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Ta réponse…"
              className="min-w-0 flex-1 rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-sm text-white outline-none placeholder:text-neutral-500 focus:border-primary/35"
              autoComplete="off"
              enterKeyHint="send"
            />
            <button
              type="submit"
              disabled={!draft.trim()}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary text-white transition-opacity hover:opacity-90 disabled:opacity-40"
              aria-label="Envoyer"
            >
              <Send className="h-4 w-4" strokeWidth={2} />
            </button>
          </form>

          {isCheckStep ? (
            <div className="mt-2 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={finishCoach}
                className="rounded-xl bg-primary/20 py-2 text-xs font-semibold text-primary hover:bg-primary/30"
              >
                Ça va mieux
              </button>
              <button
                type="button"
                onClick={handleStillStrong}
                className="rounded-xl border border-white/10 py-2 text-xs text-muted hover:bg-white/5 hover:text-white"
              >
                Encore fort
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={advance}
              className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-xl border border-white/10 py-2 text-xs font-medium text-muted transition-colors hover:bg-white/5 hover:text-white"
            >
              {currentStep?.buttonLabel ?? "Continuer"}
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} />
            </button>
          )}
        </div>
      ) : null}
    </div>
  );
}
