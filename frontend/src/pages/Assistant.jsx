import React, { useState } from "react";

export default function Assistant() {
  const [messages, setMessages] = useState([
    {
      id: 1,
      text: "Hello! I'm your oral health assistant. How can I help you today?",
      sender: "bot",
      time: new Date().toLocaleTimeString()
    }
  ]);
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);

  // FAQ data - Common questions about oral conditions
  const faqs = [
    {
      category: "Oral Cancer",
      icon: "fa-solid fa-triangle-exclamation",
      questions: [
        "What are the early signs of oral cancer?",
        "How is oral cancer diagnosed?",
        "What are the treatment options for oral cancer?",
        "Can oral cancer be cured if caught early?",
        "What causes oral cancer?",
        "Is oral cancer painful in early stages?",
        "How fast does oral cancer spread?",
        "What is the survival rate for oral cancer?"
      ]
    },
    {
      category: "OPMD",
      icon: "fa-solid fa-file-medical",
      questions: [
        "What is OPMD?",
        "What are potentially malignant disorders?",
        "What is leukoplakia?",
        "What is erythroplakia?",
        "What is oral submucous fibrosis?",
        "Can OPMD turn into cancer?",
        "How are OPMDs treated?",
        "How often should OPMD be monitored?"
      ]
    },
    {
      category: "Benign Conditions",
      icon: "fa-solid fa-check-circle",
      questions: [
        "What are common benign oral lesions?",
        "What is a fibroma?",
        "What is a mucocele?",
        "What is a papilloma?",
        "Are benign oral growths dangerous?",
        "Do benign lesions need treatment?",
        "Can benign lesions become cancerous?",
        "What is a pyogenic granuloma?"
      ]
    },
    {
      category: "Healthy Oral Care",
      icon: "fa-solid fa-tooth",
      questions: [
        "How to maintain good oral hygiene?",
        "What foods are good for oral health?",
        "How often should I visit the dentist?",
        "What is the correct way to brush?",
        "Why is flossing important?",
        "Can diet affect oral cancer risk?",
        "How to examine your mouth at home?",
        "What are warning signs to watch for?"
      ]
    }
  ];

  // Simulated responses (in real app, this would connect to AI/backend)
  const getBotResponse = (question) => {
    const lowerQuestion = question.toLowerCase();
    
    // Oral Cancer responses
    if (lowerQuestion.includes("early sign") || lowerQuestion.includes("symptom")) {
      return "Early signs of oral cancer include: persistent mouth sores that don't heal, white or reddish patches inside the mouth, lumps or thickening in the cheek, difficulty chewing or swallowing, and persistent sore throat. Regular self-examination is important.";
    }
    else if (lowerQuestion.includes("cause")) {
      return "Common causes include tobacco use (smoking/chewing), heavy alcohol consumption, HPV infection, prolonged sun exposure (for lip cancer), and poor oral hygiene. Genetic factors may also play a role.";
    }
    else if (lowerQuestion.includes("diagnos")) {
      return "Oral cancer is diagnosed through physical examination, biopsy of suspicious areas, and imaging tests like CT scans, MRI, or PET scans. Early detection significantly improves outcomes.";
    }
    else if (lowerQuestion.includes("treatment")) {
      return "Treatment depends on stage and location, but may include surgery to remove tumors, radiation therapy, chemotherapy, targeted therapy, or a combination of these approaches.";
    }
    else if (lowerQuestion.includes("survival")) {
      return "When detected early, the 5-year survival rate for oral cancer is about 80-90%. Late-stage diagnosis reduces survival rates, highlighting the importance of regular screenings.";
    }
    
    // OPMD responses
    else if (lowerQuestion.includes("opmd") || lowerQuestion.includes("potentially malignant")) {
      return "OPMD (Oral Potentially Malignant Disorders) are conditions affecting the mouth that have the potential to become cancerous over time. Common types include leukoplakia, erythroplakia, and oral submucous fibrosis.";
    }
    else if (lowerQuestion.includes("leukoplakia")) {
      return "Leukoplakia appears as white patches inside the mouth that cannot be scraped off. It's the most common OPMD and requires monitoring as a small percentage may transform into cancer.";
    }
    else if (lowerQuestion.includes("erythroplakia")) {
      return "Erythroplakia appears as red patches in the mouth and has a higher risk of becoming cancerous than leukoplakia. Any red patch persisting for more than 2 weeks should be evaluated.";
    }
    else if (lowerQuestion.includes("submucous fibrosis")) {
      return "Oral submucous fibrosis is a condition where fibrous tissue forms in the mouth, making it difficult to open the mouth. It's commonly associated with areca nut (betel quid) chewing and has malignant potential.";
    }
    
    // Benign responses
    else if (lowerQuestion.includes("benign")) {
      return "Benign oral lesions are non-cancerous growths that don't spread to other parts of the body. Common types include fibromas, mucoceles, papillomas, and pyogenic granulomas. They're usually harmless but may need removal if symptomatic.";
    }
    else if (lowerQuestion.includes("fibroma")) {
      return "A fibroma is a common benign tumor made of fibrous connective tissue. It usually appears as a firm, smooth bump on the cheek, tongue, or gums, often caused by chronic irritation or trauma.";
    }
    else if (lowerQuestion.includes("mucocele")) {
      return "A mucocele is a fluid-filled swelling caused by a blocked or damaged salivary gland. They're harmless and often resolve on their own, though persistent ones may need minor surgical removal.";
    }
    else if (lowerQuestion.includes("papilloma")) {
      return "Oral papillomas are benign growths caused by HPV virus. They appear as small, cauliflower-like bumps and are generally harmless, though they can be removed if bothersome.";
    }
    
    // Oral Health responses
    else if (lowerQuestion.includes("brush") || lowerQuestion.includes("brushing")) {
      return "Brush twice daily with fluoride toothpaste using a soft-bristled brush. Hold at a 45-degree angle to gums and use gentle circular motions. Brush for at least 2 minutes and don't forget your tongue!";
    }
    else if (lowerQuestion.includes("floss")) {
      return "Flossing removes plaque and food between teeth where your toothbrush can't reach. Floss at least once daily, gently curving around each tooth and going below the gumline.";
    }
    else if (lowerQuestion.includes("diet") || lowerQuestion.includes("food")) {
      return "A diet rich in fruits and vegetables provides antioxidants that help protect oral tissues. Limit sugary foods, acidic drinks, and processed foods. Stay hydrated with water to maintain saliva production.";
    }
    else if (lowerQuestion.includes("examine") || lowerQuestion.includes("self")) {
      return "Monthly self-examination: Look for sores that don't heal, white/red patches, lumps, or changes in texture. Check lips, cheeks, gums, tongue, roof and floor of mouth. See a dentist if anything persists over 2 weeks.";
    }
    else if (lowerQuestion.includes("dentist") || lowerQuestion.includes("check")) {
      return "Regular dental check-ups every 6 months are recommended. Your dentist can spot early signs of problems and perform professional cleaning to maintain oral health.";
    }
    else if (lowerQuestion.includes("warning") || lowerQuestion.includes("watch")) {
      return "Watch for: non-healing sores, white/red patches, lumps, difficulty chewing/swallowing, persistent sore throat, numbness, or unexplained bleeding. Any symptom lasting over 2 weeks needs professional evaluation.";
    }
    
    // Default response
    else {
      return "I'm here to help with questions about oral cancer, OPMD, benign conditions, and oral health. Could you please be more specific or ask about a particular topic?";
    }
  };

  const handleSendMessage = () => {
    if (!inputValue.trim()) return;

    // Add user message
    const userMessage = {
      id: messages.length + 1,
      text: inputValue,
      sender: "user",
      time: new Date().toLocaleTimeString()
    };
    
    setMessages(prev => [...prev, userMessage]);
    setInputValue("");
    setIsTyping(true);

    // Simulate bot typing and response
    setTimeout(() => {
      const botResponse = {
        id: messages.length + 2,
        text: getBotResponse(inputValue),
        sender: "bot",
        time: new Date().toLocaleTimeString()
      };
      setMessages(prev => [...prev, botResponse]);
      setIsTyping(false);
    }, 1500);
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleFaqClick = (question) => {
    setInputValue(question);
    // Optional: auto-send after short delay
    setTimeout(() => {
      handleSendMessage();
    }, 100);
  };

  return (
    <div className="assistant-container">
      {/* Header */}
      <div className="assistant-header">
        <h1>Oral Health Assistant</h1>
        <p>Ask me anything about oral cancer, OPMD, and oral health</p>
      </div>

      {/* FAQ Quick Access */}
      <div className="faq-section">
        <h2>Frequently Asked Questions</h2>
        <div className="faq-grid">
          {faqs.map((category, idx) => (
            <div key={idx} className="faq-category">
              <div className="category-header">
                <i className={category.icon}></i>
                <h3>{category.category}</h3>
              </div>
              <div className="category-questions">
                {category.questions.map((question, qIdx) => (
                  <button
                    key={qIdx}
                    className="faq-question-btn"
                    onClick={() => handleFaqClick(question)}
                  >
                    <i className="fa-solid fa-circle"></i>
                    {question}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Chat Section */}
      <div className="chat-section">
        <h2>Chat with Assistant</h2>
        <div className="chat-container">
          <div className="chat-messages">
            {messages.map((msg) => (
              <div key={msg.id} className={`chat-message ${msg.sender}`}>
                <div className="message-content">
                  {msg.sender === "bot" && (
                    <div className="message-avatar">
                      <i className="fa-solid fa-robot"></i>
                    </div>
                  )}
                  <div className="message-bubble">
                    <p>{msg.text}</p>
                    <span className="message-time">{msg.time}</span>
                  </div>
                  {msg.sender === "user" && (
                    <div className="message-avatar user-avatar">
                      <i className="fa-solid fa-user"></i>
                    </div>
                  )}
                </div>
              </div>
            ))}
            {isTyping && (
              <div className="chat-message bot">
                <div className="message-content">
                  <div className="message-avatar">
                    <i className="fa-solid fa-robot"></i>
                  </div>
                  <div className="typing-indicator">
                    <span></span>
                    <span></span>
                    <span></span>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="chat-input-container">
            <div className="chat-input-wrapper">
              <textarea
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Type your question here..."
                rows="1"
              />
              <button 
                onClick={handleSendMessage}
                disabled={!inputValue.trim() || isTyping}
                className="send-btn"
              >
                <i className="fa-solid fa-paper-plane"></i>
              </button>
            </div>
            <p className="input-hint">Press Enter to send, Shift+Enter for new line</p>
          </div>
        </div>
      </div>

      {/* Disclaimer */}
      <div className="assistant-footer">
        <p>
          <i className="fa-solid fa-info-circle"></i>
          This assistant provides general information only and is not a substitute for professional medical advice. 
          Always consult with a healthcare provider for medical concerns.
        </p>
      </div>
    </div>
  );
}