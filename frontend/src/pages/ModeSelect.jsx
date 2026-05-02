import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Flower2, Store, ArrowRight } from "lucide-react";
import Header from "@/components/Header";

export default function ModeSelect() {
  const cards = [
    {
      to: "/build",
      title: "Хочу букет",
      sub: "Для отправителя послания",
      desc: "Введите текст, выберите размер и тон. AI составит букет по FloraCode 2.1 — с описанием и списком растений.",
      icon: <Flower2 className="w-7 h-7" strokeWidth={1.5} />,
      testid: "mode-want-btn",
    },
    {
      to: "/florist",
      title: "Флорист",
      sub: "Для цветочного магазина",
      desc: "Введите свой ассортимент или выберите регион — система предложит стандартный набор для всех смысловых ролей FloraCode.",
      icon: <Store className="w-7 h-7" strokeWidth={1.5} />,
      testid: "mode-florist-btn",
    },
  ];

  return (
    <div className="min-h-screen" data-testid="mode-page">
      <Header subtitle="Выберите роль" />
      <section className="max-w-5xl mx-auto px-6 md:px-10 py-20 md:py-28">
        <motion.h1
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="font-serif-display text-4xl md:text-5xl mb-4"
          style={{ color: "var(--primary)" }}
        >
          Кто вы сегодня?
        </motion.h1>
        <p className="font-serif-italic text-lg mb-14" style={{ color: "var(--text-soft)" }}>
          Два входа в один сад
        </p>

        <div className="grid md:grid-cols-2 gap-8">
          {cards.map((c, i) => (
            <motion.div
              key={c.to}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: i * 0.12 }}
            >
              <Link
                to={c.to}
                className="block surface-card p-8 md:p-10 h-full transition-all duration-300 hover:-translate-y-1"
                style={{ minHeight: "280px" }}
                data-testid={c.testid}
              >
                <div className="flex items-start justify-between">
                  <div style={{ color: "var(--terracotta)" }}>{c.icon}</div>
                  <ArrowRight className="w-5 h-5 opacity-50" strokeWidth={1.5} style={{ color: "var(--primary)" }} />
                </div>
                <h2 className="font-serif-display text-3xl md:text-4xl mt-8" style={{ color: "var(--primary)" }}>
                  {c.title}
                </h2>
                <p className="font-serif-italic text-sm mt-1" style={{ color: "var(--text-soft)" }}>
                  {c.sub}
                </p>
                <p className="mt-6 leading-relaxed" style={{ color: "var(--text-soft)" }}>
                  {c.desc}
                </p>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  );
}
