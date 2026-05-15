import React from "react";

export default function Prevention() {
  const preventionTips = [
    {
      title: "Regular Screening",
      description: "Monthly self-examination and annual professional dental check-ups can detect early signs of oral abnormalities.",
      icon: "fa-solid fa-stethoscope"
    },
    {
      title: "Avoid Tobacco",
      description: "Tobacco use in any form significantly increases the risk of oral cancer. Quitting reduces risk even after years of use.",
      icon: "fa-solid fa-ban"
    },
    {
      title: "Limit Alcohol",
      description: "Excessive alcohol consumption is a major risk factor. Limit intake to reduce chances of developing oral lesions.",
      icon: "fa-solid fa-wine-glass"
    },
    {
      title: "Healthy Diet",
      description: "Diet rich in fruits and vegetables provides essential antioxidants that help protect oral tissues from damage.",
      icon: "fa-solid fa-carrot"
    },
    {
      title: "Sun Protection",
      description: "Use SPF lip balm and avoid excessive sun exposure to prevent lip cancer, especially in sunny climates.",
      icon: "fa-solid fa-sun"
    },
    {
      title: "HPV Vaccination",
      description: "HPV infection is linked to oral cancers. Vaccination provides protection against high-risk HPV types.",
      icon: "fa-solid fa-syringe"
    }
  ];

  const riskFactors = [
    "Tobacco use (cigarettes, cigars, pipes, smokeless tobacco)",
    "Heavy alcohol consumption",
    "HPV (Human Papillomavirus) infection",
    "Prolonged sun exposure to lips",
    "Poor oral hygiene",
    "Weakened immune system"
  ];

  const warningSigns = [
    "Persistent mouth sore that doesn't heal",
    "White or reddish patch inside mouth",
    "Lump or thickening in cheek",
    "Difficulty chewing or swallowing",
    "Persistent sore throat or hoarseness",
    "Numbness in mouth or lips"
  ];

  return (
    <div className="prevention-container">

      <div className="prevention-header">
        <h1>Oral Cancer Prevention</h1>
        <p>Knowledge and early action are your best defense</p>
      </div>

      <div className="overview-section">
        <div className="overview-content">
          <h2>Prevention is Better Than Cure</h2>
          <p>
            Oral cancer is highly preventable when proper precautions are taken. 
            By understanding risk factors and maintaining healthy habits, you can 
            significantly reduce your chances of developing oral lesions.
          </p>
        </div>

        <div className="stats-card">
          <div className="stat-item">
            <i className="fa-solid fa-triangle-exclamation stat-icon"></i>
            <span className="stat-number">75%</span>
            <span className="stat-label">of oral cancers linked to tobacco and alcohol</span>
          </div>

          <div className="stat-item">
            <i className="fa-solid fa-heart-pulse stat-icon"></i>
            <span className="stat-number">80-90%</span>
            <span className="stat-label">survival rate with early detection</span>
          </div>
        </div>
      </div>

      <div className="tips-section">
        <h2>Essential Prevention Tips</h2>
        <div className="tips-grid">
          {preventionTips.map((tip, index) => (
            <div key={index} className="tip-card">
              <div className="tip-icon">
                <i className={tip.icon}></i>
              </div>
              <h3>{tip.title}</h3>
              <p>{tip.description}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="two-column-section">

        <div className="info-card">
          <h3>
            <i className="fa-solid fa-exclamation-triangle"></i>
            Major Risk Factors
          </h3>
          <ul>
            {riskFactors.map((factor, index) => (
              <li key={index}>
                <i className="fa-solid fa-circle-dot"></i>
                {factor}
              </li>
            ))}
          </ul>
        </div>

        <div className="info-card">
          <h3>
            <i className="fa-solid fa-bell"></i>
            Warning Signs
          </h3>
          <ul>
            {warningSigns.map((sign, index) => (
              <li key={index}>
                <i className="fa-solid fa-circle-check"></i>
                {sign}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="habits-section">
        <h2>Daily Habits for Oral Health</h2>
        <div className="habits-grid">

          <div className="habit-item">
            <i className="fa-solid fa-tooth"></i>
            <div>
              <h4>Brush twice daily</h4>
              <p>Use fluoride toothpaste and soft-bristled brush</p>
            </div>
          </div>

          <div className="habit-item">
            <i className="fa-solid fa-teeth-open"></i>
            <div>
              <h4>Floss regularly</h4>
              <p>Remove plaque between teeth and under gumline</p>
            </div>
          </div>

          <div className="habit-item">
            <i className="fa-solid fa-glass-water"></i>
            <div>
              <h4>Stay hydrated</h4>
              <p>Drink water to maintain saliva production</p>
            </div>
          </div>

          <div className="habit-item">
            <i className="fa-solid fa-utensils"></i>
            <div>
              <h4>Balanced diet</h4>
              <p>Limit sugary foods and acidic drinks</p>
            </div>
          </div>

        </div>
      </div>

      <div className="prevention-footer">
        <p>
          Regular dental check-ups every 6 months can help detect issues early.
          If you notice any persistent changes in your mouth, consult a healthcare professional.
        </p>
      </div>

    </div>
  );
}