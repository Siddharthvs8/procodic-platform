"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { ArrowLeft, Moon, Star, Zap } from "lucide-react";

const symbols = [
  { name: "Star", Icon: Star },
  { name: "Moon", Icon: Moon },
  { name: "Bolt", Icon: Zap },
] as const;

export type SignalMood = "curious" | "happy" | "thinking";
type Phase = "show" | "answer" | "matched" | "missed";

// Consecutive cues differ so each round can be read without relying on motion.
function newSequence(previous?: number[]) {
  const roll = (limit: number) => Math.floor(Math.random() * limit);
  const first = previous ? (previous[0] + 1 + roll(2)) % 3 : roll(3);
  const second = (first + 1 + roll(2)) % 3;
  return [first, second, (second + 1 + roll(2)) % 3];
}

type Props = {
  keyboardEntry: boolean;
  onBack: (keyboard: boolean) => void;
  onMood?: (mood: SignalMood) => void;
};

export function SignalMatch({ keyboardEntry, onBack, onMood }: Props) {
  const [sequence, setSequence] = useState(() => newSequence());
  const [phase, setPhase] = useState<Phase>("show");
  const [index, setIndex] = useState(0);
  const moveFocus = useRef(keyboardEntry);
  const game = useRef<HTMLDivElement>(null);
  const { name, Icon } = symbols[sequence[index]];

  useLayoutEffect(() => {
    if (!moveFocus.current) return;
    game.current?.querySelector<HTMLButtonElement>("[data-first]")?.focus({preventScroll:true});
    moveFocus.current = false;
  }, [phase]);

  function next(keyboard: boolean) {
    if (index < sequence.length - 1) {
      setIndex(index + 1);
    } else {
      moveFocus.current = keyboard;
      setIndex(0);
      setPhase("answer");
      onMood?.("thinking");
    }
  }

  function answer(selected: number, keyboard: boolean) {
    if (selected !== sequence[index] || index === sequence.length - 1) {
      const matched = selected === sequence[index];
      moveFocus.current = keyboard;
      setPhase(matched ? "matched" : "missed");
      onMood?.(matched ? "happy" : "curious");
    } else {
      setIndex(index + 1);
    }
  }

  function restart(fresh: boolean, keyboard: boolean) {
    if (fresh) setSequence(newSequence(sequence));
    moveFocus.current = keyboard;
    setIndex(0);
    setPhase("show");
    onMood?.("curious");
  }

  return (
    <div className="nova-signal" id="nova-play-activities" ref={game} role="group" aria-label="Signal match"
      onKeyDown={event => {
        if (event.key === "Escape") {event.stopPropagation(); onBack(true);}
      }}>
      <strong>Signal match</strong>
      {phase === "show" && <>
        <div className="nova-signal-cue" role="status" aria-atomic="true">
          <span>Remember signal {index + 1} of 3</span>
          <strong data-signal={name}><Icon size={23} aria-hidden="true" />{name}</strong>
        </div>
        <button type="button" data-first onClick={event => next(event.detail === 0)}>
          {index === 2 ? "Repeat sequence" : "Next signal"}
        </button>
      </>}
      {phase === "answer" && <>
        <span role="status" aria-atomic="true">Choose signal {index + 1} of 3.</span>
        <div className="nova-signal-keys">
          {symbols.map(({name: label, Icon: Glyph}, choice) => (
            <button key={label} type="button" data-first={choice === 0 ? "" : undefined}
              onClick={event => answer(choice, event.detail === 0)}>
              <Glyph size={16} aria-hidden="true" />{label}
            </button>
          ))}
        </div>
      </>}
      {(phase === "matched" || phase === "missed") && <>
        <span role="status">{phase === "matched" ? "All three signals matched." : "That sequence didn’t match."}</span>
        {phase === "missed" &&
          <button type="button" data-first onClick={event => restart(false, event.detail === 0)}>Retry sequence</button>}
        <button type="button" data-first={phase === "matched" ? "" : undefined}
          onClick={event => restart(true, event.detail === 0)}>New sequence</button>
      </>}
      <button className="nova-signal-back" type="button" onClick={event => onBack(event.detail === 0)}>
        <ArrowLeft size={13} aria-hidden="true"/>Back to activities
      </button>
    </div>
  );
}
