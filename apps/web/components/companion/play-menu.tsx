"use client";

import { useId, useLayoutEffect, useRef, useState } from "react";
import { ChevronRight, Crosshair, Hand, Orbit, Radio, Square } from "lucide-react";
import { SignalMatch, type SignalMood } from "./signal-match";
import "./play-menu.css";

export type PlayChoice = "catch" | "roll" | "high-five";

const activities = [
  { id: "catch", label: "Catch Nova", hint: "Make three catches.", icon: Crosshair },
  { id: "roll", label: "Barrel roll", hint: "Send Nova into a spin.", icon: Orbit },
  { id: "high-five", label: "High five", hint: "Tap Nova’s raised paw.", icon: Hand },
  { id: "signal", label: "Signal match", hint: "Remember three symbols.", icon: Radio },
] as const;

type PlayMenuProps = {
  active: PlayChoice | null;
  feedback: string | null;
  motionOff: boolean;
  onChoose: (choice: PlayChoice) => void;
  onSignalMood?: (mood: SignalMood) => void;
};

export function PlayMenu({ active, feedback, motionOff, onChoose, onSignalMood }: PlayMenuProps) {
  const id = useId();
  const [signalOpen, setSignalOpen] = useState(false);
  const keyboard = useRef(false);
  const signalButton = useRef<HTMLButtonElement>(null);
  useLayoutEffect(() => {
    if (!signalOpen && keyboard.current) signalButton.current?.focus({preventScroll:true});
  }, [signalOpen]);
  if (signalOpen) return <SignalMatch keyboardEntry={keyboard.current} onMood={onSignalMood} onBack={viaKeyboard => {
    keyboard.current = viaKeyboard;
    setSignalOpen(false);
  }}/>;
  return (
    <div className="nova-play-menu" id="nova-play-activities" role="group" aria-label="Choose an activity">
      {activities.map(activity => {
        const isActive = active === activity.id;
        const chasing = isActive && activity.id === "catch";
        const disabled = motionOff && activity.id === "roll";
        const hint = disabled ? "Requires motion." : chasing ? "Return Nova to its perch." : activity.hint;
        const Icon = activity.icon;
        const titleId = `${id}-${activity.id}-title`;
        const hintId = `${id}-${activity.id}-hint`;
        return (
          <button
            key={activity.id}
            className="nova-activity"
            type="button"
            data-activity={activity.id}
            data-active={isActive}
            disabled={disabled}
            aria-labelledby={titleId}
            aria-describedby={hintId}
            ref={activity.id === "signal" ? signalButton : undefined}
            onClick={event => {
              if (activity.id === "signal") {
                if (active === "catch") onChoose("catch");
                keyboard.current = event.detail === 0;
                setSignalOpen(true);
                onSignalMood?.("curious");
              } else onChoose(activity.id);
            }}
          >
            <span className="nova-activity-icon"><Icon size={18} strokeWidth={1.65} aria-hidden="true" /></span>
            <span className="nova-activity-copy">
              <strong id={titleId}>{chasing ? "Stop chase" : activity.label}</strong>
              <span id={hintId}>{hint}</span>
            </span>
            {chasing
              ? <Square className="nova-activity-indicator" size={12} aria-hidden="true" />
              : <ChevronRight className="nova-activity-indicator" size={15} aria-hidden="true" />}
          </button>
        );
      })}
      <p className="nova-play-feedback" role="status" aria-atomic="true">{feedback}</p>
    </div>
  );
}
