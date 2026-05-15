import { useEffect, useState } from "react";
import api from "../services/api";

export default function Dashboard() {

  const [stats, setStats] = useState({
    benign: 0,
    healthy: 0,
    oca: 0,
    opmd: 0
  });

  const [recentPredictions, setRecentPredictions] = useState([]);
  const [isConnected, setIsConnected] = useState(false);
  const [lastUpdate, setLastUpdate] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  /* ================= FETCH DATA ================= */

  useEffect(() => {

    fetchDashboardData();

    const interval = setInterval(fetchDashboardData, 10000);

    return () => clearInterval(interval);

  }, []);

  const fetchDashboardData = async () => {

    try {

      setLoading(true);

      const health = await api.checkHealth();

      if (health.status === "online") {

        setIsConnected(true);
        setError(null);

        const statsData = await api.getStatistics();
        const predictionsData = await api.getPredictions();

        const classCounts = statsData.class_counts || {};

        setStats({
          benign: classCounts.Benign || 0,
          healthy: classCounts.Healthy || 0,
          oca: classCounts.OCA || 0,
          opmd: classCounts.OPMD || 0
        });

        setRecentPredictions(predictionsData || []);

        setLastUpdate(new Date().toLocaleTimeString());

      } else {

        setIsConnected(false);
        setError("Backend server is offline");

      }

    } catch (err) {

      console.error("Dashboard error:", err);

      setIsConnected(false);
      setError("Failed to connect to backend");

    } finally {

      setLoading(false);

    }

  };

  /* ================= CALCULATIONS ================= */

  const total =
    stats.benign +
    stats.healthy +
    stats.oca +
    stats.opmd;

  const percentage = (value) =>
    total === 0 ? "0.0" : ((value / total) * 100).toFixed(1);

  /* ================= UI ================= */

  return (
    <div className="dashboard">

      <div className="dashboard-header">

        <div>
          <h1>Oral Scan Analytics</h1>
          <p>AI-powered diagnostic classification system</p>

          {lastUpdate && (
            <p className="update-info">
              Last updated: {lastUpdate}
            </p>
          )}
        </div>

        <div className={`connection-status ${isConnected ? "connected" : "disconnected"}`}>
          {isConnected ? "Model Connected" : "Model Disconnected"}
        </div>

      </div>

      {error && (
        <div className="error-message">
          {error}
          <button onClick={fetchDashboardData}>
            Retry
          </button>
        </div>
      )}

      {loading && (
        <div className="loading-state">
          Loading dashboard data...
        </div>
      )}

      {!loading && (

        <>

          {/* METRICS */}

          <div className="metrics-grid">

            <MetricCard
              title="Total Classifications"
              value={total}
            />

            <MetricCard
              title="High Risk Cases"
              value={stats.oca + stats.opmd}
            />

            <MetricCard
              title="Benign"
              value={stats.benign}
            />

            <MetricCard
              title="Healthy"
              value={stats.healthy}
            />

          </div>

          {/* CLASS RESULTS */}

          <div className="results-section">

            <h2>Classification Results</h2>

            <div className="results-grid">

              <ResultCard
                title="Benign"
                value={stats.benign}
                percent={percentage(stats.benign)}
                risk="low"
              />

              <ResultCard
                title="Healthy"
                value={stats.healthy}
                percent={percentage(stats.healthy)}
                risk="healthy"
              />

              <ResultCard
                title="Oral Cancer (OCA)"
                value={stats.oca}
                percent={percentage(stats.oca)}
                risk="high"
              />

              <ResultCard
                title="OPMD"
                value={stats.opmd}
                percent={percentage(stats.opmd)}
                risk="medium"
              />

            </div>

          </div>

          {/* RECENT PREDICTIONS */}

          {recentPredictions.length > 0 && (

            <div className="recent-predictions">

              <h2>Recent Classifications</h2>

              <table>

                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Filename</th>
                    <th>Prediction</th>
                    <th>Confidence</th>
                    <th>Time</th>
                  </tr>
                </thead>

                <tbody>

                  {recentPredictions.map((pred) => (

                    <tr key={pred.id}>

                      <td>{pred.id}</td>

                      <td>
                        {pred.filename?.substring(0, 20)}
                      </td>

                      <td>{pred.prediction}</td>

                      <td>{(pred.confidence*100).toFixed(1)}%</td>

                      <td>
                        {new Date(pred.timestamp).toLocaleString()}
                      </td>

                    </tr>

                  ))}

                </tbody>

              </table>

            </div>

          )}

        </>

      )}

    </div>
  );
}

/* ================= SMALL COMPONENTS ================= */

function MetricCard({ title, value }) {

  return (
    <div className="metric-card">
      <span>{title}</span>
      <h2>{value}</h2>
    </div>
  );
}

function ResultCard({ title, value, percent, risk }) {

  return (
    <div className={`result-card ${risk}`}>

      <div className="result-header">

        <span>{title}</span>

        <span className="badge">
          {risk}
        </span>

      </div>

      <h2>{value}</h2>

      <p>{percent}% of total</p>

      <div className="progress">

        <div
          className="progress-fill"
          style={{ width: `${percent}%` }}
        />

      </div>

    </div>
  );
}