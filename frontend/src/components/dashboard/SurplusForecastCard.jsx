import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { getMLSurplusForecast } from "../../services/mlService";

export default function SurplusForecastCard() {
  const { t } = useTranslation();
  const [forecastData, setForecastData] = useState([]);
  const [recommendation, setRecommendation] = useState("Loading ML Model Predictions...");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadForecast();
  }, []);

  const loadForecast = async () => {
    try {
      setLoading(true);
      const data = await getMLSurplusForecast();
      setForecastData(data.forecast || []);
      setRecommendation(data.recommendation || "Scikit-Learn ML Model active.");
    } catch (err) {
      console.error("Failed to load ML forecast:", err);
      setForecastData([]);
      setRecommendation("Forecast unavailable. Check the server connection and retry.");
    } finally {
      setLoading(false);
    }
  };

  const maxSurplus = Math.max(...forecastData.map((d) => d.surplusKg || 10), 80);

  return (
    <div className="bg-white rounded-3xl shadow-sm p-6 sm:p-8 border border-slate-100 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b pb-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 flex items-center gap-2">
            🔮 {t("cards.surplus_forecast")}
          </h2>
          <p className="text-xs text-slate-500 mt-1 font-medium">
            {t("cards.surplus_subtitle")}
          </p>
        </div>
        <span className="bg-purple-100 text-purple-800 text-xs px-3.5 py-1.5 rounded-full font-extrabold self-start sm:self-auto border border-purple-200">
          🤖 {t("ml.active")}
        </span>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-10">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-purple-600"></div>
        </div>
      ) : (
        <div className="grid grid-cols-7 gap-2 sm:gap-3 items-end h-44 pt-4 pb-2 border-b border-slate-100">
          {forecastData.map((item, idx) => (
            <div key={idx} className="flex flex-col items-center gap-2 h-full justify-end group">
              <span className="text-[10px] sm:text-[11px] font-extrabold text-slate-700">{item.surplusKg}kg</span>
              <div
                className={`w-full max-w-[32px] rounded-t-xl transition-all duration-500 shadow-sm group-hover:scale-105 ${item.color}`}
                style={{ height: `${(item.surplusKg / maxSurplus) * 100}%` }}
              ></div>
              <span className="text-[10px] sm:text-xs font-bold text-slate-600 mt-1">{item.day}</span>
            </div>
          ))}
        </div>
      )}

      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between text-xs text-slate-600 bg-purple-50/80 p-4 rounded-2xl border border-purple-100 gap-3">
        <span className="font-semibold text-purple-950">
          💡 <strong className="text-purple-900">{t("ml.prediction")}:</strong> {recommendation}
        </span>
        <button
          onClick={loadForecast}
          className="text-purple-700 hover:text-purple-900 font-extrabold whitespace-nowrap text-xs underline"
        >
          🔄 Re-run ML Inference
        </button>
      </div>
    </div>
  );
}
