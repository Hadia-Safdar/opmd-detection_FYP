import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../services/api";

export default function Signup() {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        full_name: "",
        email: "",
        password: "",
        confirmPassword: "",
        age: "",
        gender: ""
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const validateForm = () => {
        if (!formData.full_name || !formData.email || !formData.password || !formData.confirmPassword || !formData.age || !formData.gender) {
            setError("Please fill in all fields");
            return false;
        }
        
        if (formData.password.length < 6) {
            setError("Password must be at least 6 characters");
            return false;
        }
        
        if (formData.password !== formData.confirmPassword) {
            setError("Passwords do not match");
            return false;
        }
        
        return true;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!validateForm()) return;

        setLoading(true);
        setError("");

        const result = await api.signup({
            full_name: formData.full_name,
            email: formData.email,
            password: formData.password,
            age: Number(formData.age),
            gender: formData.gender
        });
        
        if (result.success) {
            navigate("/dashboard");
        } else {
            setError(result.error);
        }
        
        setLoading(false);
    };

    // Styles (UNCHANGED)
    const styles = {
        container: {
            height: "100vh",
            display: "flex",
            fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
            overflow: "hidden"
        },
        leftColumn: {
            flex: "1",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
            height: "100vh"
        },
        rightColumn: {
            flex: "1",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "#f8fafc",
            height: "100vh",
            padding: "40px"
        },
        card: {
            background: "white",
            borderRadius: "16px",
            boxShadow: "0 20px 40px rgba(0, 0, 0, 0.1)",
            width: "100%",
            maxWidth: "400px",
            padding: "35px"
        },
        rightContent: {
            maxWidth: "450px",
            textAlign: "left"
        },
        header: {
            marginBottom: "25px",
            textAlign: "center"
        },
        title: {
            fontSize: "28px",
            fontWeight: "700",
            color: "#1a1a1a",
            marginBottom: "6px"
        },
        subtitle: {
            color: "#666",
            fontSize: "14px"
        },
        form: {
            display: "flex",
            flexDirection: "column",
            gap: "16px"
        },
        inputGroup: {
            display: "flex",
            flexDirection: "column",
            gap: "5px"
        },
        label: {
            fontSize: "13px",
            fontWeight: "600",
            color: "#374151"
        },
        input: {
            width: "100%",
            padding: "10px 14px",
            border: "2px solid #e5e7eb",
            borderRadius: "8px",
            fontSize: "14px",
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
            fontSize: "16px"
        },
        button: {
            width: "100%",
            padding: "12px",
            background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
            color: "white",
            border: "none",
            borderRadius: "8px",
            fontSize: "15px",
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
            padding: "10px",
            borderRadius: "6px",
            fontSize: "13px",
            marginBottom: "15px"
        },
        footer: {
            textAlign: "center",
            marginTop: "20px",
            fontSize: "13px",
            color: "#666"
        },
        link: {
            color: "#667eea",
            textDecoration: "none",
            fontWeight: "600"
        },
        loader: {
            width: "18px",
            height: "18px",
            border: "3px solid rgba(255,255,255,0.3)",
            borderTop: "3px solid white",
            borderRadius: "50%",
            animation: "spin 1s linear infinite",
            margin: "0 auto"
        },
        welcomeTitle: {
            fontSize: "32px",
            fontWeight: "700",
            color: "#1e293b",
            marginBottom: "15px",
            lineHeight: "1.2"
        },
        welcomeText: {
            fontSize: "15px",
            color: "#475569",
            marginBottom: "25px",
            lineHeight: "1.5"
        },
        bulletPoints: {
            display: "flex",
            flexDirection: "column",
            gap: "12px"
        },
        bulletItem: {
            display: "flex",
            alignItems: "center",
            gap: "10px",
            fontSize: "14px",
            color: "#334155"
        },
        bulletIcon: {
            width: "20px",
            height: "20px",
            borderRadius: "50%",
            background: "#667eea",
            color: "white",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "12px"
        },
        passwordHint: {
            fontSize: "11px",
            color: "#9ca3af",
            marginTop: "4px"
        }
    };

    return (
        <div style={styles.container}>
            <div style={styles.leftColumn}>
                <div style={styles.card}>
                    <div style={styles.header}>
                        <h1 style={styles.title}>Create Account</h1>
                        <p style={styles.subtitle}>Join OP-Scan today</p>
                    </div>

                    {error && <div style={styles.error}>⚠️ {error}</div>}

                    <form onSubmit={handleSubmit} style={styles.form}>

                        {/* FULL NAME */}
                        <div style={styles.inputGroup}>
                            <label style={styles.label}>Full Name</label>
                            <input type="text" name="full_name" value={formData.full_name} onChange={handleChange} style={styles.input} />
                        </div>

                        {/* EMAIL */}
                        <div style={styles.inputGroup}>
                            <label style={styles.label}>Email</label>
                            <input type="email" name="email" value={formData.email} onChange={handleChange} style={styles.input} />
                        </div>

                        {/* AGE */}
                        <div style={styles.inputGroup}>
                            <label style={styles.label}>Age</label>
                            <input type="number" name="age" value={formData.age} onChange={handleChange} style={styles.input} />
                        </div>

                        {/* GENDER */}
                        <div style={styles.inputGroup}>
                            <label style={styles.label}>Gender</label>
                            <select name="gender" value={formData.gender} onChange={handleChange} style={styles.input}>
                                <option value="">Select Gender</option>
                                <option value="Male">Male</option>
                                <option value="Female">Female</option>
                            </select>
                        </div>

                        {/* PASSWORD */}
                        <div style={styles.inputGroup}>
                            <label style={styles.label}>Password</label>
                            <div style={styles.passwordWrapper}>
                                <input type={showPassword ? "text" : "password"} name="password" value={formData.password} onChange={handleChange} style={styles.input} />
                                <button type="button" onClick={() => setShowPassword(!showPassword)} style={styles.passwordToggle}>
                                    👁️
                                </button>
                            </div>
                        </div>

                        {/* CONFIRM PASSWORD */}
                        <div style={styles.inputGroup}>
                            <label style={styles.label}>Confirm Password</label>
                            <input type="password" name="confirmPassword" value={formData.confirmPassword} onChange={handleChange} style={styles.input} />
                        </div>

                        <button type="submit" disabled={loading} style={styles.button}>
                            {loading ? <div style={styles.loader}></div> : "Sign Up"}
                        </button>

                    </form>

                    <div style={styles.footer}>
                        Already have an account? <Link to="/login" style={styles.link}>Login</Link>
                    </div>
                </div>
            </div>

            {/* RIGHT SIDE UNCHANGED */}
            <div style={styles.rightColumn}>
                <div style={styles.rightContent}>
                    <h2 style={styles.welcomeTitle}>Join OP-Scan Today</h2>
                    <p style={styles.welcomeText}>
                        Start using AI-powered oral cancer detection tool.
                    </p>
                </div>
            </div>
        </div>
    );
}