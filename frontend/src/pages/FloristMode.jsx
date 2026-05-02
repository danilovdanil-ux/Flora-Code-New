import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Loader2, Sparkles, ArrowRight } from "lucide-react";
import Header from "@/components/Header";
import { api, TRADITIONS } from "@/lib/floracode";

export default function FloristMode() {
  const navigate = useNavigate();
  const [inventory, setInventory] = useState("");
  const [tradition, setTradition] = useState(TRADITIONS[0]);
  const [suggestion, setSuggestion] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const suggest = async () => {
    setError("");
    setLoading(true);
    try {
      const { data } = await api.post("/florist/suggest", {
        inventory: inventory.trim(),
        tradition,
      });
      setSuggestion(data);
    } catch (e) {
      setError(e?.response?.data?.detail || "Не удалось получить ассортимент");
    } finally {
      setLoading(false);
    }
  };

  const useForBouquet = () => {
    const items = (suggestion?.standard_assortment || []).map((s) => s);
    sessionStorage.setItem("floristInventory", JSON.stringify(items));
    navigate("/build");
  };

  return (
    <div className="min-h-screen" data-testid="florist-page">
      <Header subtitle="Флорист" />

      <section className="max-w-4xl mx-auto px-6 md:px-10 py-12 md:py-20">
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
          <p className="font-serif-italic uppercase tracking-[0.3em] text-xs mb-4" style={{ color: "var(--terracotta)" }}>
            Управление ассортиментом
          </p>
          <h1 className="font-serif-display text-4xl md:text-5xl mb-4" style={{ color: "var(--primary)" }}>
            Сад вашего магазина
          </h1>
          <p className="font-serif-italic text-lg mb-12" style={{ color: "var(--text-soft)" }}>
            Введите свой ассортимент через запятую — или попросите AI собрать стандартный набор по традиции региона
          </p>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <div className="md:col-span-2">
            <label className="block font-serif-display text-lg mb-2" style={{ color: "var(--primary)" }}>
              Ваш ассортимент
            </label>
            <textarea
              value={inventory}
              onChange={(e) => setInventory(e.target.value)}
              placeholder="Роза белая, Эустома, Хризантема, Гипсофила…"
              className="input-field"
              style={{ minHeight: "180px" }}
              data-testid="inventory-textarea"
            />
          </div>
          <div>
            <label className="block font-serif-display text-lg mb-2" style={{ color: "var(--primary)" }}>
              Традиция / регион
            </label>
            <select className="input-field" value={tradition} onChange={(e) => setTradition(e.target.value)} data-testid="florist-tradition-select">
              {TRADITIONS.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
            <button
              type="button"
              onClick={suggest}
              disabled={loading}
              className="btn-primary mt-4 w-full justify-center"
              data-testid="florist-suggest-btn"
            >
              {loading ? (<><Loader2 className="w-4 h-4 animate-spin" /> Подбираем…</>) : (<><Sparkles className="w-4 h-4" /> Стандартный ассортимент</>)}
            </button>
          </div>
        </div>

        {error && <p className="text-sm mb-4" style={{ color: "var(--terracotta)" }} data-testid="florist-error">{error}</p>}

        {suggestion && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="surface-card p-8"
            data-testid="florist-suggestion-card"
          >
            <div className="divider-leaf mb-6"><span>Стандартный ассортимент · {tradition}</span></div>
            <div className="grid sm:grid-cols-2 gap-3 mb-6">
              {suggestion.standard_assortment.map((item, i) => (
                <div
                  key={i}
                  className="px-4 py-3 bg-white border rounded-md font-serif-display"
                  style={{ borderColor: "var(--border)", color: "var(--primary)" }}
                  data-testid={`assortment-item-${i}`}
                >
                  {item}
                </div>
              ))}
            </div>
            <p className="font-serif-italic leading-relaxed" style={{ color: "var(--text-soft)" }}>
              {suggestion.note}
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <button type="button" onClick={useForBouquet} className="btn-primary" data-testid="use-for-bouquet-btn">
                Создать букет из этого ассортимента <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </section>
    </div>
  );
}
