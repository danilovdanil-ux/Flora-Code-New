import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, ChevronUp, Sparkles, Loader2 } from "lucide-react";
import Header from "@/components/Header";
import { api, SIZE_OPTIONS, STYLES, TONES, SHAPES, PALETTES, PACKAGINGS, TRADITIONS } from "@/lib/floracode";

export default function BouquetBuilder() {
  const navigate = useNavigate();
  const [message, setMessage] = useState("");
  const [sizeIdx, setSizeIdx] = useState(2);
  const [style, setStyle] = useState(STYLES[2].value);
  const [tone, setTone] = useState(TONES[0].value);
  const [advanced, setAdvanced] = useState(false);
  const [shape, setShape] = useState("");
  const [palette, setPalette] = useState("");
  const [packaging, setPackaging] = useState("");
  const [tradition, setTradition] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const selectedSize = SIZE_OPTIONS[sizeIdx];

  const submit = async () => {
    if (!message.trim()) {
      setError("Послание не может быть пустым");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const { data } = await api.post("/bouquet/generate", {
        message: message.trim(),
        size: selectedSize.value,
        style,
        tone,
        shape: shape || null,
        palette: palette || null,
        packaging: packaging || null,
        tradition: tradition || null,
      });
      sessionStorage.setItem("currentBouquet", JSON.stringify({ ...data, shape, palette, packaging, tradition }));
      navigate("/result");
    } catch (e) {
      setError(e?.response?.data?.detail || "Не удалось создать букет. Попробуйте ещё раз.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen" data-testid="builder-page">
      <Header subtitle="Хочу букет" />

      <section className="max-w-3xl mx-auto px-6 md:px-10 py-12 md:py-20">
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <p className="font-serif-italic uppercase tracking-[0.3em] text-xs mb-4" style={{ color: "var(--terracotta)" }}>
            Шаг первый
          </p>
          <h1 className="font-serif-display text-4xl md:text-5xl mb-4" style={{ color: "var(--primary)" }}>
            Что вы хотите сказать?
          </h1>
          <p className="font-serif-italic text-lg mb-10" style={{ color: "var(--text-soft)" }}>
            До 150 знаков — этого достаточно для целого послания
          </p>

          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value.slice(0, 150))}
            placeholder="Я думаю о тебе чаще, чем готова признаться…"
            className="input-field font-serif-display text-2xl leading-relaxed"
            style={{ minHeight: "160px", fontFamily: "Playfair Display, serif" }}
            data-testid="message-textarea"
          />
          <div className="flex justify-between mt-2 text-sm" style={{ color: "var(--text-soft)" }}>
            <span className="font-serif-italic">{message.length === 0 ? "Шёпот ждёт слов…" : "Каждое слово станет цветком"}</span>
            <span data-testid="char-counter">{message.length}/150</span>
          </div>
        </motion.div>

        {/* Size slider */}
        <div className="mt-14">
          <div className="flex items-baseline justify-between mb-4">
            <h2 className="font-serif-display text-2xl" style={{ color: "var(--primary)" }}>Размер букета</h2>
            <span className="font-serif-italic" style={{ color: "var(--text-soft)" }}>
              {selectedSize.label} цветов · <em>{selectedSize.note}</em>
            </span>
          </div>
          <input
            type="range"
            className="floracode-range"
            min="0"
            max={SIZE_OPTIONS.length - 1}
            value={sizeIdx}
            onChange={(e) => setSizeIdx(Number(e.target.value))}
            data-testid="size-slider"
          />
          <div className="flex justify-between mt-2 text-xs font-serif-italic" style={{ color: "var(--text-soft)" }}>
            {SIZE_OPTIONS.map((s, i) => (
              <span key={s.value} className={i === sizeIdx ? "font-bold" : ""} style={{ color: i === sizeIdx ? "var(--primary)" : "inherit" }}>
                {s.label}
              </span>
            ))}
          </div>
        </div>

        {/* Style + Tone */}
        <div className="grid md:grid-cols-2 gap-6 mt-14">
          <div>
            <label className="block font-serif-display text-lg mb-2" style={{ color: "var(--primary)" }}>Стиль</label>
            <select className="input-field" value={style} onChange={(e) => setStyle(e.target.value)} data-testid="style-select">
              {STYLES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
            </select>
          </div>
          <div>
            <label className="block font-serif-display text-lg mb-2" style={{ color: "var(--primary)" }}>Тон послания</label>
            <select className="input-field" value={tone} onChange={(e) => setTone(e.target.value)} data-testid="tone-select">
              {TONES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
            </select>
          </div>
        </div>

        {/* Advanced toggle */}
        <button
          type="button"
          onClick={() => setAdvanced((v) => !v)}
          className="mt-10 inline-flex items-center gap-2 font-serif-italic underline-offset-4 hover:underline"
          style={{ color: "var(--terracotta)" }}
          data-testid="advanced-toggle"
        >
          {advanced ? <><ChevronUp className="w-4 h-4" /> Всё упростить</> : <><ChevronDown className="w-4 h-4" /> Всё усложнить</>}
        </button>

        <AnimatePresence>
          {advanced && (
            <motion.div
              key="adv"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.4 }}
              className="overflow-hidden"
            >
              <div className="grid md:grid-cols-2 gap-6 mt-8">
                <SelectField label="Форма" value={shape} onChange={setShape} options={SHAPES} testid="shape-select" />
                <SelectField label="Колорит" value={palette} onChange={setPalette} options={PALETTES} testid="palette-select" />
                <SelectField label="Упаковка" value={packaging} onChange={setPackaging} options={PACKAGINGS} testid="packaging-select" />
                <SelectField label="Традиция / регион" value={tradition} onChange={setTradition} options={TRADITIONS} testid="tradition-select" />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {error && (
          <p className="mt-8 text-sm" style={{ color: "var(--terracotta)" }} data-testid="builder-error">
            {error}
          </p>
        )}

        <div className="mt-12 flex justify-end">
          <button
            type="button"
            onClick={submit}
            disabled={loading || !message.trim()}
            className="btn-primary text-base"
            data-testid="create-bouquet-btn"
          >
            {loading ? (<><Loader2 className="w-4 h-4 animate-spin" /> Букет складывается…</>) : (<><Sparkles className="w-4 h-4" /> Создать букет</>)}
          </button>
        </div>
      </section>
    </div>
  );
}

function SelectField({ label, value, onChange, options, testid }) {
  return (
    <div>
      <label className="block font-serif-display text-lg mb-2" style={{ color: "var(--primary)" }}>{label}</label>
      <select className="input-field" value={value} onChange={(e) => onChange(e.target.value)} data-testid={testid}>
        <option value="">— по выбору AI —</option>
        {options.map((o) => <option key={o} value={o}>{o}</option>)}
      </select>
    </div>
  );
}
