/** "> typed text▌" — mono, with a blinking aqua caret. */
const TerminalBar = ({ text }: { text: string }) => (
  <div className="inline-flex h-8 items-center gap-2 rounded-full border border-line bg-surface/70 px-3.5 font-mono text-xs text-fg backdrop-blur-sm">
    <span aria-hidden className="text-aqua">
      &gt;
    </span>
    <span className="whitespace-pre">{text}</span>
    <span aria-hidden className="-ml-1.5 inline-block h-3.5 w-1.75 bg-aqua motion-safe:animate-caret" />
  </div>
);

export default TerminalBar;
