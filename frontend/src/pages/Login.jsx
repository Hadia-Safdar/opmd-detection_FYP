import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../services/api";

export default function Login() {
    const navigate = useNavigate();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [showPassword, setShowPassword] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!email || !password) {
            setError("Please fill in all fields");
            return;
        }

        setLoading(true);
        setError("");

        const result = await api.login(email, password);
        
        if (result.success) {
            navigate("/dashboard");
        } else {
            setError(result.error || "Invalid email or password");
        }
        
        setLoading(false);
    };

    // Styles object
    const styles = {
        container: {
            minHeight: "100vh",
            display: "flex",
            fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
        },
        leftColumn: {
            flex: "1",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
            padding: "40px"
        },
        rightColumn: {
            flex: "1",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "#f8fafc",
            padding: "40px",
            position: "relative",
            overflow: "hidden"
        },
        card: {
            background: "white",
            borderRadius: "20px",
            boxShadow: "0 20px 40px rgba(0, 0, 0, 0.1)",
            width: "100%",
            maxWidth: "400px",
            padding: "40px",
            animation: "slideUp 0.5s ease"
        },
        rightContent: {
            maxWidth: "500px",
            textAlign: "center",
            animation: "fadeIn 0.8s ease"
        },
        header: {
            textAlign: "center",
            marginBottom: "30px"
        },
        title: {
            fontSize: "28px",
            fontWeight: "700",
            color: "#1a1a1a",
            marginBottom: "8px"
        },
        subtitle: {
            color: "#666",
            fontSize: "14px"
        },
        form: {
            display: "flex",
            flexDirection: "column",
            gap: "20px"
        },
        inputGroup: {
            display: "flex",
            flexDirection: "column",
            gap: "6px"
        },
        label: {
            fontSize: "14px",
            fontWeight: "600",
            color: "#374151"
        },
        input: {
            width: "100%",
            padding: "12px 16px",
            border: "2px solid #e5e7eb",
            borderRadius: "8px",
            fontSize: "15px",
            transition: "all 0.3s ease",
            outline: "none",
            boxSizing: "border-box"
        },
        passwordWrapper: {
            position: "relative",
            width: "100%"
        },
        passwordToggle: {
            position: "absolute",
            right: "12px",
            top: "50%",
            transform: "translateY(-50%)",
            background: "none",
            border: "none",
            color: "#9ca3af",
            cursor: "pointer",
            fontSize: "18px"
        },
        button: {
            width: "100%",
            padding: "14px",
            background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
            color: "white",
            border: "none",
            borderRadius: "8px",
            fontSize: "16px",
            fontWeight: "600",
            cursor: "pointer",
            transition: "all 0.3s ease",
            marginTop: "10px"
        },
        buttonDisabled: {
            opacity: 0.6,
            cursor: "not-allowed"
        },
        error: {
            backgroundColor: "#fee2e2",
            color: "#dc2626",
            padding: "12px",
            borderRadius: "8px",
            fontSize: "14px",
            marginBottom: "20px",
            border: "1px solid #fecaca"
        },
        footer: {
            textAlign: "center",
            marginTop: "25px",
            fontSize: "14px",
            color: "#666"
        },
        link: {
            color: "#667eea",
            textDecoration: "none",
            fontWeight: "600",
            marginLeft: "5px"
        },
        loader: {
            width: "20px",
            height: "20px",
            border: "3px solid rgba(255,255,255,0.3)",
            borderTop: "3px solid white",
            borderRadius: "50%",
            animation: "spin 1s linear infinite",
            margin: "0 auto"
        },
        // Right side content styles
        welcomeTitle: {
            fontSize: "42px",
            fontWeight: "800",
            color: "#1e293b",
            marginBottom: "20px",
            lineHeight: "1.2"
        },
        welcomeText: {
            fontSize: "18px",
            color: "#475569",
            marginBottom: "40px",
            lineHeight: "1.6"
        },
        featureList: {
            textAlign: "left",
            marginBottom: "40px"
        },
        featureItem: {
            display: "flex",
            alignItems: "center",
            gap: "15px",
            marginBottom: "20px",
            padding: "15px",
            background: "white",
            borderRadius: "12px",
            boxShadow: "0 4px 6px rgba(0,0,0,0.05)"
        },
        featureIcon: {
            width: "48px",
            height: "48px",
            borderRadius: "12px",
            background: "linear-gradient(135deg, #667eea20, #764ba220)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "24px"
        },
        featureText: {
            flex: "1"
        },
        featureTitle: {
            fontSize: "16px",
            fontWeight: "600",
            color: "#1e293b",
            marginBottom: "4px"
        },
        featureDesc: {
            fontSize: "14px",
            color: "#64748b"
        },
       
    };

    // Add keyframes for animations
    const styleSheet = document.createElement("style");
    styleSheet.textContent = `
        @keyframes slideUp {
            from {
                opacity: 0;
                transform: translateY(20px);
            }
            to {
                opacity: 1;
                transform: translateY(0);
            }
        }
        
        @keyframes fadeIn {
            from {
                opacity: 0;
            }
            to {
                opacity: 1;
            }
        }
        
        @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
        }
        
        input:focus {
            border-color: #667eea !important;
            box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1) !important;
        }
        
        button:hover:not(:disabled) {
            transform: translateY(-2px);
            box-shadow: 0 10px 20px rgba(102, 126, 234, 0.3);
        }
        
        @media (max-width: 768px) {
            .login-container {
                flex-direction: column;
            }
        }
    `;
    document.head.appendChild(styleSheet);

    return (
        <div style={styles.container} className="login-container">
            {/* Left Column - Login Form */}
            <div style={styles.leftColumn}>
                <div style={styles.card}>
                    <div style={styles.header}>
                        <h1 style={styles.title}>Welcome Back</h1>
                        <p style={styles.subtitle}>Sign in to your account</p>
                    </div>

                    {error && (
                        <div style={styles.error}>
                            ⚠️ {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} style={styles.form}>
                        <div style={styles.inputGroup}>
                            <label style={styles.label}>Email</label>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="Enter your email"
                                style={styles.input}
                                disabled={loading}
                            />
                        </div>

                        <div style={styles.inputGroup}>
                            <label style={styles.label}>Password</label>
                            <div style={styles.passwordWrapper}>
                                <input
                                    type={showPassword ? "text" : "password"}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="Enter your password"
                                    style={styles.input}
                                    disabled={loading}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    style={styles.passwordToggle}
                                >
                                    {showPassword ? "👁️" : "👁️‍🗨️"}
                                </button>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            style={{
                                ...styles.button,
                                ...(loading ? styles.buttonDisabled : {})
                            }}
                        >
                            {loading ? (
                                <div style={styles.loader}></div>
                            ) : (
                                "Sign In"
                            )}
                        </button>
                    </form>

                    <div style={styles.footer}>
                        Don't have an account?{" "}
                        <Link to="/signup" style={styles.link}>
                            Sign up
                        </Link>
                    </div>
                </div>
            </div>

            {/* Welcome Content */}
            <div style={styles.rightColumn}>
                <div style={styles.rightContent}>
                    <h2 style={styles.welcomeTitle}>
                        Early Detection<br />
                        <span style={{ color: "#667eea" }}>Saves Lives</span>
                    </h2>
                    
                    <p style={styles.welcomeText}>
                        Join thousands of healthcare professionals using AI-powered 
                        oral cancer detection technology.
                    </p>

                    {/* Features */}
                    <div style={styles.featureList}>
                        <div style={styles.featureItem}>
                            <div style={styles.featureIcon}>🤖</div>
                            <div style={styles.featureText}>
                                <h4 style={styles.featureTitle}>AI-Powered Analysis</h4>
                                <p style={styles.featureDesc}>95% accuracy in detecting OPMD</p>
                            </div>
                        </div>

                        <div style={styles.featureItem}>
                            <div style={styles.featureIcon}>⚡</div>
                            <div style={styles.featureText}>
                                <h4 style={styles.featureTitle}>Instant Results</h4>
                                <p style={styles.featureDesc}>Get results in under 5 seconds</p>
                            </div>
                        </div>

                        <div style={styles.featureItem}>
                            <div style={styles.featureIcon}>🔒</div>
                            <div style={styles.featureText}>
                                <h4 style={styles.featureTitle}>HIPAA Compliant</h4>
                                <p style={styles.featureDesc}>Your data is always secure</p>
                            </div>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
}