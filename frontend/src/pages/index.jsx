import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import api from "../services/api";

export default function Index() {
  const navigate = useNavigate();

  const [stats, setStats] = useState({
    imagesAnalyzed: 0,
    accuracyRate: 0,
    earlyDetections: 0,
    riskCases: 0,
    lastUpdated: null
  });

  const [modelStatus, setModelStatus] = useState("checking");
  const [showUpdateAlert, setShowUpdateAlert] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchData = async () => {
    try {

      const health = await api.checkHealth();

      if (health.status === "online" || health.model_loaded === true) {

        setModelStatus("online");
        setShowUpdateAlert(true);
        setTimeout(() => setShowUpdateAlert(false), 5000);
        setError(null);

        const statsData = await api.getStatistics();

        if (statsData && statsData.total_predictions !== undefined) {

          const counts = statsData.class_counts || {};

          const benign = counts.Benign || 0;
          const healthy = counts.Healthy || 0;
          const oca = counts.OCA || 0;
          const opmd = counts.OPMD || 0;

          setStats({
            imagesAnalyzed: statsData.total_predictions,
            accuracyRate: calculateAccuracy(statsData.total_predictions, benign, healthy),
            earlyDetections: oca + opmd,
            riskCases: oca + opmd,
            lastUpdated: new Date().toLocaleTimeString()
          });

        }

      } else {

        setModelStatus("offline");
        setError("Backend server is offline");

      }

    } catch (err) {

      console.error(err);
      setModelStatus("offline");
      setError("Cannot connect to backend");

    }
  };

  const calculateAccuracy = (total, benign, healthy) => {

    if (total > 0) {

      const correct = benign + healthy;

      return ((correct / total) * 100).toFixed(1);

    }

    return 0;

  };

  return (
    <div className="home-wrapper">

      {showUpdateAlert && modelStatus === "online" && (
        <div className="status-alert">
          <i className="fas fa-check-circle"></i>
          AI Model is now online and ready
        </div>
      )}

      {error && (
        <div className="status-alert error">
          <i className="fas fa-exclamation-circle"></i>
          {error}
        </div>
      )}

      <section className="hero-section">

        <div className="hero-content">

          <h1 className="hero-title">
            AI for Early <span className="gradient-text">Oral Cancer</span> Detection
          </h1>

          <p className="hero-subtitle">
            OP-Scan uses deep learning to analyze oral lesions and provide
            instant risk classification for early diagnosis.
          </p>

          <div className="hero-buttons">

            <button
              className="btn btn-primary"
              onClick={() => navigate("/diagnose")}
              disabled={modelStatus !== "online"}
            >
              Start Diagnosis
            </button>

            <button
              className="btn btn-outline"
              onClick={() => navigate("/assistant")}
            >
              Ask AI Assistant
            </button>

          </div>

          {stats.lastUpdated && (
            <div className="live-indicator">
              Updated {stats.lastUpdated}
            </div>
          )}

        </div>
      </section>

      <section className="features-section">

        <h2 className="section-title">Why Choose OP-Scan</h2>

        <div className="features-grid">

          <div className="feature-card">
            <i className="fas fa-brain feature-icon"></i>
            <h3>AI Powered Analysis</h3>
            <p>Deep learning trained on clinical datasets for accurate detection.</p>
          </div>

          <div className="feature-card">
            <i className="fas fa-bolt feature-icon"></i>
            <h3>Instant Results</h3>
            <p>Upload an image and receive classification in seconds.</p>
          </div>

          <div className="feature-card">
            <i className="fas fa-user-md feature-icon"></i>
            <h3>Clinical Guidance</h3>
            <p>Recommendations aligned with international clinical guidelines.</p>
          </div>

        </div>

        <div className="stats-banner">

          <div className="stat-item">
            <span className="stat-value">{stats.imagesAnalyzed}</span>
            <span className="stat-label">Images Analyzed</span>
          </div>

          <div className="stat-item">
            <span className="stat-value">{stats.accuracyRate}%</span>
            <span className="stat-label">Healthy/Benign Rate</span>
          </div>

          <div className="stat-item">
            <span className="stat-value">{stats.earlyDetections}</span>
            <span className="stat-label">Early Risk Detected</span>
          </div>

          <div className="stat-item">
            <span className="stat-value">{stats.riskCases}</span>
            <span className="stat-label">High Risk Cases</span>
          </div>

        </div>

      </section>

      <section className="cta-section">

        <h2>Start AI-powered screening today</h2>

        <button
          className="btn btn-primary large"
          onClick={() => navigate("/diagnose")}
          disabled={modelStatus !== "online"}
        >
          Start Diagnosis
        </button>

      </section>

    </div>
  );
}