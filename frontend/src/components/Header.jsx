import { Link } from "react-router-dom";
import { Leaf } from "lucide-react";

export default function Header({ subtitle }) {
  return (
    <header
      className="sticky top-0 z-30 backdrop-blur-xl"
      style={{ background: "rgba(249,246,240,0.8)", borderBottom: "1px solid var(--border)" }}
      data-testid="app-header"
    >
      <div className="max-w-6xl mx-auto px-6 md:px-10 py-5 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3 group" data-testid="header-home-link">
          <Leaf className="w-5 h-5" strokeWidth={1.5} style={{ color: "var(--primary)" }} />
          <div className="leading-tight">
            <div className="font-serif-display text-xl tracking-tight" style={{ color: "var(--primary)" }}>
              Говорящий букет
            </div>
            <div className="font-serif-italic text-xs" style={{ color: "var(--text-soft)" }}>
              FloraCode 2.1
            </div>
          </div>
        </Link>
        {subtitle && (
          <div className="hidden md:block font-serif-italic text-sm" style={{ color: "var(--text-soft)" }}>
            {subtitle}
          </div>
        )}
      </div>
    </header>
  );
}
