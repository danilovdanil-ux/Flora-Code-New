import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Sparkles, Flower2, ScrollText } from "lucide-react";
import Header from "@/components/Header";

const HERO_BG = "https://images.unsplash.com/photo-1490750967868-88cb4ecb07cb?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80";

export default function Landing() {
  return (
    <div className="min-h-screen" data-testid="landing-page">
      <Header subtitle="Древний язык цветов, переписанный заново" />

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div
          className="absolute inset-0 -z-10"
          style={{
            backgroundImage: `linear-gradient(180deg, rgba(249,246,240,0.55), rgba(249,246,240,0.95)), url(${HERO_BG})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        />
        <div className="max-w-6xl mx-auto px-6 md:px-10 pt-20 pb-28 md:pt-32 md:pb-40">
          <motion.p
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="font-serif-italic uppercase tracking-[0.3em] text-xs mb-6"
            style={{ color: "var(--terracotta)" }}
          >
            FloraCode 2.1 — лингвистический протокол флориографии
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.05 }}
            className="font-serif-display text-5xl md:text-7xl leading-[1.05] max-w-4xl"
            style={{ color: "var(--primary)" }}
          >
            Букет, который <em className="font-serif-italic">говорит вслух</em> то, что обычно остаётся между строк.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.15 }}
            className="mt-8 max-w-2xl text-lg md:text-xl leading-relaxed"
            style={{ color: "var(--text-soft)" }}
          >
            Введите послание — мы переведём его в букет по правилам FloraCode 2.1: каждый цветок становится буквой,
            слогом или словом. Цвет несёт чувство, форма — интонацию, упаковка — этикет.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.3 }}
            className="mt-12 flex flex-wrap items-center gap-4"
          >
            <Link to="/mode" className="btn-primary text-base" data-testid="cta-start-btn">
              Начать <ArrowRight className="w-4 h-4" strokeWidth={1.8} />
            </Link>
            <a href="#how" className="btn-secondary text-base" data-testid="cta-howitworks-link">
              Как это работает
            </a>
          </motion.div>
        </div>
      </section>

      {/* Three pillars */}
      <section id="how" className="max-w-6xl mx-auto px-6 md:px-10 py-24">
        <div className="divider-leaf mb-14">
          <span>Три уровня перевода</span>
        </div>
        <div className="grid md:grid-cols-3 gap-8">
          {[
            {
              icon: <ScrollText className="w-6 h-6" strokeWidth={1.5} />,
              title: "Фонетика",
              text: "Каждый стебель — слог. Форма соцветия задаёт согласный, обработка стебля — гласный. Имена, слова, предложения.",
            },
            {
              icon: <Flower2 className="w-6 h-6" strokeWidth={1.5} />,
              title: "Семантика",
              text: "Цвет лепестков переводится в эмоцию: белый — истина, красный — воля, синий — покой. Логемы складываются как иероглифы.",
            },
            {
              icon: <Sparkles className="w-6 h-6" strokeWidth={1.5} />,
              title: "Архитектура",
              text: "Симметрия — эпос. Асимметрия — драма. Шипы и упаковка задают регистр: от дикой искренности до протокола.",
            },
          ].map((p, i) => (
            <motion.div
              key={p.title}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: i * 0.1 }}
              className="surface-card p-8"
              data-testid={`pillar-${i}`}
            >
              <div style={{ color: "var(--terracotta)" }}>{p.icon}</div>
              <h3 className="font-serif-display text-2xl mt-5 mb-3" style={{ color: "var(--primary)" }}>
                {p.title}
              </h3>
              <p className="leading-relaxed" style={{ color: "var(--text-soft)" }}>
                {p.text}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="max-w-4xl mx-auto px-6 md:px-10 pb-28 text-center">
        <p className="font-serif-italic text-2xl md:text-3xl leading-relaxed" style={{ color: "var(--primary)" }}>
          «Не цветы говорят за человека —<br />человек говорит цветами».
        </p>
        <p className="mt-6 font-serif-italic text-sm" style={{ color: "var(--text-soft)" }}>
          — Введение к протоколу FloraCode 2.1
        </p>
        <div className="mt-12">
          <Link to="/mode" className="btn-primary" data-testid="cta-start-bottom-btn">
            Создать свой букет <ArrowRight className="w-4 h-4" strokeWidth={1.8} />
          </Link>
        </div>
      </section>

      <footer className="py-10 border-t" style={{ borderColor: "var(--border)" }}>
        <div className="max-w-6xl mx-auto px-6 md:px-10 flex flex-wrap items-center justify-between gap-4 text-sm" style={{ color: "var(--text-soft)" }}>
          <span className="font-serif-italic">FloraCode 2.1 · Говорящий букет</span>
          <span>© {new Date().getFullYear()}</span>
        </div>
      </footer>
    </div>
  );
}
