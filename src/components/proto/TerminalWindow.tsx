type TerminalWindowProps = {
  title: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  /** Opts into the window-open reveal driven by bindTerminalReveals. */
  animated?: boolean;
};

/** One tiled window: a thin title strip and its content. */
export function TerminalWindow({ title, children, className, animated }: TerminalWindowProps) {
  return (
    <div className={className ? `tui-window ${className}` : "tui-window"} data-window={animated ? "" : undefined}>
      <div className="tui-titlebar">
        <span className="tui-title">{title}</span>
      </div>
      {children}
    </div>
  );
}
