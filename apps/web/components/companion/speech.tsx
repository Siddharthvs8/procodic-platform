"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, ArrowUpRight, ChevronDown, Gamepad2, Pause, Play, X } from "lucide-react";
import { PlayMenu, type PlayChoice } from "./play-menu";
import type { SignalMood } from "./signal-match";

type Props = {
  message: string;
  open: boolean;
  expanded: boolean;
  reducedMotion: boolean;
  paused: boolean;
  side: "left" | "right";
  playMenuOpen: boolean;
  activePlay: PlayChoice | null;
  playFeedback: string | null;
  onPlayChoice: (choice: PlayChoice) => void;
  onSignalMood?: (mood: SignalMood) => void;
  onTogglePlayMenu: () => void;
  onToggleExpanded: () => void;
  onDismiss: () => void;
  onPause: () => void;
  onHide: () => void;
  onExplore: (href: string) => void;
};

const destinations = [
  ["Products", "/products"],
  ["Applied AI", "/ai-research"],
  ["Learning", "/training"],
  ["Meet the team", "/about"],
  ["Let’s talk", "/contact"],
];

export function CompanionSpeech({
  message, open, expanded, reducedMotion, paused, side, playMenuOpen, activePlay, playFeedback,
  onPlayChoice, onSignalMood, onTogglePlayMenu, onToggleExpanded, onDismiss, onPause, onHide, onExplore,
}: Props) {
  const [length, setLength] = useState(0);
  const playToggle = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const motionOff = reducedMotion || paused;

  useEffect(() => {
    if (!open || playMenuOpen || motionOff) {
      setLength(message.length);
      return;
    }
    setLength(0);
    const start = performance.now();
    const timer = window.setInterval(() => {
      const count = Math.floor((performance.now() - start) / 16);
      setLength(Math.min(message.length, count));
      if (count >= message.length) clearInterval(timer);
    }, 40);
    return () => clearInterval(timer);
  }, [message, open, motionOff, playMenuOpen]);

  useEffect(() => {
    if (!open || !playMenuOpen) return;
    const origin = document.activeElement;
    if (origin?.closest(".companion-actor") && origin.matches(":focus-visible")) {
      panel.current?.querySelector<HTMLButtonElement>(".nova-activity:not(:disabled)")?.focus({ preventScroll: true });
    }
  }, [open, playMenuOpen]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          ref={panel}
          className="companion-speech"
          data-side={side}
          data-panel={playMenuOpen ? "play" : "guide"}
          role="region"
          aria-label={playMenuOpen ? "Play with Nova" : "Nova’s site guide"}
          initial={{ opacity: 0, y: motionOff ? 0 : 8, scale: motionOff ? 1 : .96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: motionOff ? 0 : 4 }}
          transition={{ duration: motionOff ? 0 : .22 }}
          onKeyDown={event => {
            if (event.key !== "Escape") return;
            event.stopPropagation();
            if (playMenuOpen) {
              onTogglePlayMenu();
              playToggle.current?.focus({ preventScroll: true });
            } else onDismiss();
          }}
        >
          <div className="companion-speech-head">
            <span><i /> NOVA <b>{playMenuOpen ? "PLAY TOGETHER" : "YOUR AI COPILOT"}</b></span>
            <button type="button" aria-label="Close Nova’s message" onClick={onDismiss}><X size={13} /></button>
          </div>
          {playMenuOpen ? (
            <PlayMenu active={activePlay} feedback={playFeedback} motionOff={motionOff} onChoose={onPlayChoice}
              onSignalMood={onSignalMood} />
          ) : (
            <>
              <p className="companion-message">
                <span className="companion-sr" role="status" aria-live="polite" aria-atomic="true">{message}</span>
                <span className="companion-text-reserve" aria-hidden="true">{message}</span>
                <span className="companion-text-typed" aria-hidden="true">
                  {message.slice(0, length)}{length < message.length && <i className="companion-caret" />}
                </span>
              </p>
              <button className="companion-options-toggle" type="button" onClick={onToggleExpanded}
                aria-expanded={expanded} aria-controls={expanded ? "nova-directions" : undefined}>
                {expanded ? "A little direction" : "Show me around"}
                <ChevronDown size={13} style={{ transform: expanded ? "rotate(180deg)" : undefined }} />
              </button>
              {expanded && (
                <div id="nova-directions" className="companion-options">
                  <div className="companion-destinations">
                    {destinations.map(([label, href]) => (
                      <button type="button" key={href} onClick={() => onExplore(href)}>{label}<ArrowUpRight size={13} /></button>
                    ))}
                  </div>
                  <div className="companion-preferences">
                    <button type="button" onClick={onPause}>
                      {paused ? <Play size={12} /> : <Pause size={12} />} {paused ? "Resume motion" : "Pause motion"}
                    </button>
                    <button type="button" onClick={onHide}>Hide Nova</button>
                  </div>
                </div>
              )}
            </>
          )}
          <button
            ref={playToggle} type="button" className="companion-options-toggle nova-play-toggle"
            aria-expanded={playMenuOpen} aria-controls={playMenuOpen ? "nova-play-activities" : undefined}
            onClick={onTogglePlayMenu}
          >
            {playMenuOpen ? "Back to guide" : "Play with Nova"}
            {playMenuOpen ? <ArrowLeft size={14} /> : <Gamepad2 size={15} />}
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
