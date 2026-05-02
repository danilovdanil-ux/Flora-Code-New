import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Loader2, Image as ImageIcon, QrCode, ArrowLeft, Flower2 } from "lucide-react";
import Header from "@/components/Header";
import { api } from "@/lib/floracode";

const PLANT_PLACEHOLDER = "https://images.unsplash.com/photo-1613539246066-78db6ec47330?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80";

export default function BouquetResult() {
  const navigate = useNavigate();
  const [bouquet, setBouquet] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [loadingPreview, setLoadingPreview] = useState(false);
  const [previewError, setPreviewError] = useState("");
  const [qrUrl, setQrUrl] = useState(null);
  const [loadingQr, setLoadingQr] = useState(false);
  const [showPayment, setShowPayment] = useState(false);

  useEffect(() => {
    const raw = sessionStorage.getItem("currentBouquet");
    if (!raw) {
      navigate("/build");
      return;
    }
    setBouquet(JSON.parse(raw));
  }, [navigate]);

  if (!bouquet) {
    return (
      <div className="min-h-screen flex items-center justify-center" data-testid="result-loading">
        <Loader2 className="w-6 h-6 animate-spin" style={{ color: "var(--primary)" }} />
      </div>
    );
  }

  const generatePreview = async () => {
    setLoadingPreview(true);
    setPreviewError("");
    try {
      const { data } = await api.post("/bouquet/preview", {
        bouquet_id: bouquet.id,
        plants: bouquet.plants,
        description: bouquet.description,
        shape: bouquet.shape || null,
        palette: bouquet.palette || null,
        packaging: bouquet.packaging || null,
      });
      setPreviewUrl(data.image_base64);
    } catch (e) {
      setPreviewError(e?.response?.data?.detail || "Не удалось сгенерировать превью");
    } finally {
      setLoadingPreview(false);
    }
  };

  const generateQr = async () => {
    setShowPayment(true);
    if (qrUrl) return;
    setLoadingQr(true);
    try {
      const { data } = await api.post("/payment/qr", { bouquet_id: bouquet.id, amount: 250 });
      setQrUrl(data.qr_base64);
    } catch {
      // ignore
    } finally {
      setLoadingQr(false);
    }
  };

  return (
    <div className="min-h-screen pb-24" data-testid="result-page">
      <Header subtitle="Ваш букет" />

      <section className="max-w-6xl mx-auto px-6 md:px-10 py-10">
        <button
          type="button"
          onClick={() => navigate("/build")}
          className="inline-flex items-center gap-2 mb-8 font-serif-italic hover:underline"
          style={{ color: "var(--text-soft)" }}
          data-testid="back-btn"
        >
          <ArrowLeft className="w-4 h-4" /> Назад к редактору
        </button>

        <motion.p
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}
          className="font-serif-italic uppercase tracking-[0.3em] text-xs"
          style={{ color: "var(--terracotta)" }}
        >
          Послание · {bouquet.style} · {bouquet.tone}
        </motion.p>
        <motion.h1
          initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
          className="font-serif-display text-3xl md:text-5xl mt-3 mb-2 leading-tight"
          style={{ color: "var(--primary)" }}
          data-testid="bouquet-message"
        >
          «{bouquet.message}»
        </motion.h1>

        {/* Tetris bento */}
        <div className="grid md:grid-cols-12 gap-6 mt-10">
          {/* Description */}
          <motion.div
            initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.1 }}
            className="md:col-span-7 surface-card p-8 md:p-10"
            data-testid="bouquet-description-card"
          >
            <div className="divider-leaf mb-6"><span>Художественное описание</span></div>
            <p className="font-serif-display text-xl md:text-2xl leading-relaxed" style={{ color: "var(--primary)" }}>
              {bouquet.description}
            </p>
          </motion.div>

          {/* Preview area */}
          <motion.div
            initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.2 }}
            className="md:col-span-5 surface-card overflow-hidden"
            style={{ minHeight: "420px" }}
            data-testid="bouquet-preview-card"
          >
            {previewUrl ? (
              <img src={previewUrl} alt="Букет" className="w-full h-full object-cover" data-testid="bouquet-preview-img" />
            ) : (
              <div className="h-full flex flex-col items-center justify-center p-10 text-center">
                <Flower2 className="w-10 h-10 mb-4" strokeWidth={1.2} style={{ color: "var(--sage)" }} />
                <p className="font-serif-italic" style={{ color: "var(--text-soft)" }}>
                  Превью студийного качества генерируется AI
                </p>
                <p className="text-xs mt-2" style={{ color: "var(--sage)" }}>
                  Обычно 30–60 секунд
                </p>
                <button
                  type="button"
                  onClick={generatePreview}
                  disabled={loadingPreview}
                  className="btn-primary mt-6"
                  data-testid="generate-preview-btn"
                >
                  {loadingPreview ? (<><Loader2 className="w-4 h-4 animate-spin" /> Снимаем букет…</>) : (<><ImageIcon className="w-4 h-4" /> Показать букет</>)}
                </button>
                {previewError && <p className="mt-4 text-sm" style={{ color: "var(--terracotta)" }} data-testid="preview-error">{previewError}</p>}
              </div>
            )}
          </motion.div>

          {/* Plants summary */}
          <motion.div
            initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.3 }}
            className="md:col-span-12"
          >
            <div className="divider-leaf my-8"><span>{bouquet.plants.length} растений · {bouquet.total_count} стеблей</span></div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5" data-testid="plants-grid">
              {bouquet.plants.map((p, i) => (
                <motion.div
                  key={`${p.latin}-${i}`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: 0.05 * i }}
                  className="botanical-card flex gap-4"
                  data-testid={`plant-card-${i}`}
                >
                  <div
                    className="w-20 h-20 rounded-md flex-shrink-0 bg-cover bg-center"
                    style={{
                      backgroundImage: `url(${PLANT_PLACEHOLDER})`,
                      filter: "sepia(0.15) saturate(0.9)",
                    }}
                    aria-hidden="true"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="font-serif-display text-lg leading-tight truncate" style={{ color: "var(--primary)" }}>
                        {p.name}
                      </h3>
                      <span
                        className="text-sm font-serif-display"
                        style={{ color: "var(--terracotta)" }}
                        data-testid={`plant-quantity-${i}`}
                      >
                        × {p.quantity}
                      </span>
                    </div>
                    <p className="font-serif-italic text-sm" style={{ color: "var(--text-soft)" }}>
                      {p.latin}
                    </p>
                    <p className="text-xs mt-1 uppercase tracking-wider" style={{ color: "var(--sage)" }}>
                      {p.color}
                    </p>
                    <p className="mt-3 text-sm leading-relaxed" style={{ color: "var(--text-soft)" }}>
                      {p.meaning}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Payment */}
        <div className="mt-16 surface-card p-8 md:p-10" data-testid="payment-card">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <div className="font-serif-italic uppercase tracking-[0.3em] text-xs" style={{ color: "var(--terracotta)" }}>
                Оплата · демо-режим
              </div>
              <div className="font-serif-display text-3xl md:text-4xl mt-2" style={{ color: "var(--primary)" }}>
                250 ₽
              </div>
              <p className="font-serif-italic text-sm mt-2" style={{ color: "var(--text-soft)" }}>
                Фиксированная стоимость одного послания. Оплата через QR-код.
              </p>
            </div>
            <button
              type="button"
              onClick={generateQr}
              className="btn-primary"
              data-testid="pay-qr-btn"
            >
              <QrCode className="w-4 h-4" /> {showPayment && qrUrl ? "Готово · QR ниже" : "Оплатить QR-код"}
            </button>
          </div>

          {showPayment && (
            <div className="mt-8 flex flex-col md:flex-row items-center gap-8 pt-8 border-t" style={{ borderColor: "var(--border)" }}>
              <div className="bg-white p-4 rounded-md border" style={{ borderColor: "var(--border)" }} data-testid="qr-image-wrapper">
                {loadingQr || !qrUrl ? (
                  <div className="w-[220px] h-[220px] flex items-center justify-center">
                    <Loader2 className="w-6 h-6 animate-spin" style={{ color: "var(--primary)" }} />
                  </div>
                ) : (
                  <img src={qrUrl} alt="QR-код оплаты" className="w-[220px] h-[220px]" data-testid="qr-image" />
                )}
              </div>
              <div className="flex-1">
                <h3 className="font-serif-display text-2xl mb-2" style={{ color: "var(--primary)" }}>
                  Отсканируйте QR-код
                </h3>
                <p className="leading-relaxed" style={{ color: "var(--text-soft)" }}>
                  В демо-режиме QR содержит идентификатор букета и сумму. Реальная интеграция с платёжной системой
                  подключается отдельным контуром.
                </p>
                <p className="font-serif-italic text-sm mt-4" style={{ color: "var(--terracotta)" }}>
                  ID букета: <code style={{ fontFamily: "monospace" }}>{bouquet.id.slice(0, 8)}…</code>
                </p>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
