import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Mail, Lock, ShieldCheck } from "lucide-react";
import { FaGithub, FaGoogle } from "react-icons/fa";
import API from "../services/api";
import "../styles/Login.css";
import { GoogleLogin } from "@react-oauth/google";

function Login() {
    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const handleLogin = async (e) => {
        e.preventDefault();

        try {
            const response = await API.post("/auth/login", {
                email,
                password,
            });

            localStorage.setItem("token", response.data.access_token);
            navigate("/dashboard");
        } catch (error) {
            alert(error?.response?.data?.detail || "Invalid Email or Password");
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-left">
                <div className="brand">
                    <div className="brand-icon">
                        <ShieldCheck size={34} />
                    </div>
                    <h2>Consistency Checker</h2>
                </div>

                <div className="hero-box">
                    <ShieldCheck size={82} />
                    <h1>Enterprise Task Governance</h1>
                    <p>
                        Upload client dumps, validate task mappings, detect missing tasks,
                        and generate audit-ready reports securely.
                    </p>
                </div>
            </div>

            <div className="auth-right">
                <div className="login-card">
                    <h1>Welcome Back</h1>
                    <p className="subtitle">Sign in to continue to your workspace</p>

                    <form onSubmit={handleLogin}>
                        <label>Email Address</label>
                        <div className="input-box">
                            <Mail size={18} />
                            <input
                                type="email"
                                placeholder="Enter your email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>

                        <label>Password</label>
                        <div className="input-box">
                            <Lock size={18} />
                            <input
                                type="password"
                                placeholder="Enter your password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                        </div>

                        <div className="forgot-row">
                            <Link to="/forgot-password">Forgot password?</Link>
                        </div>

                        <button className="primary-btn" type="submit">
                            Sign In
                        </button>
                    </form>

                    <div className="divider">
                        <span></span>
                        <p>or continue with</p>
                        <span></span>
                    </div>

                    <div className="social-row">
                        <GoogleLogin
                            onSuccess={async (credentialResponse) => {
                                try {
                                    const res = await API.post("/auth/google-login", {
                                        credential: credentialResponse.credential,
                                    });

                                    localStorage.setItem("token", res.data.access_token);
                                    navigate("/dashboard");
                                } catch (error) {
                                    alert("Google login failed");
                                }
                            }}
                            onError={() => {
                                alert("Google Login Failed");
                            }}
                        />
                    </div>

                    <p className="bottom-text">
                        Don&apos;t have an account? <Link to="/register">Create account</Link>
                    </p>
                </div>
            </div>
        </div>
    );
}

export default Login;