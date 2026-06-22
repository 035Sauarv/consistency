import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { ShieldCheck, User, Mail, Lock } from "lucide-react";
import API from "../services/api";
import "../styles/Register.css";

function Register() {
    const navigate = useNavigate();

    const [form, setForm] = useState({
        full_name: "",
        email: "",
        password: "",
        confirmPassword: "",
    });

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value,
        });
    };

    const handleRegister = async (e) => {
        e.preventDefault();

        if (form.password !== form.confirmPassword) {
            alert("Passwords do not match");
            return;
        }

        try {
            await API.post("/auth/register", {
                full_name: form.full_name,
                email: form.email,
                password: form.password,
            });

            alert("Registration successful");
            navigate("/");
        } catch (error) {
            alert(
                error?.response?.data?.detail ||
                "Registration failed"
            );
        }
    };

    return (
        <div className="register-page">
            <div className="register-left">
                <div className="brand">
                    <div className="brand-icon">
                        <ShieldCheck size={34} />
                    </div>
                    <h2>Consistency Engine</h2>
                </div>

                <div className="hero-box">
                    <ShieldCheck size={82} />
                    <h1>Secure Task Governance</h1>
                    <p>
                        Create your workspace to validate task mappings,
                        detect missing tasks, and generate audit-ready
                        consistency reports.
                    </p>
                </div>
            </div>

            <div className="register-right">
                <div className="register-card">
                    <h1>Create Your Account</h1>

                    <p className="subtitle">
                        Join the Consistency Engine Platform
                    </p>

                    <form onSubmit={handleRegister}>
                        <label>Full Name</label>
                        <div className="input-box">
                            <User size={18} />
                            <input
                                type="text"
                                name="full_name"
                                value={form.full_name}
                                onChange={handleChange}
                                placeholder="Enter full name"
                                required
                            />
                        </div>

                        <label>Email Address</label>
                        <div className="input-box">
                            <Mail size={18} />
                            <input
                                type="email"
                                name="email"
                                value={form.email}
                                onChange={handleChange}
                                placeholder="Enter email"
                                required
                            />
                        </div>

                        <label>Password</label>
                        <div className="input-box">
                            <Lock size={18} />
                            <input
                                type="password"
                                name="password"
                                value={form.password}
                                onChange={handleChange}
                                placeholder="Enter password"
                                required
                            />
                        </div>

                        <label>Confirm Password</label>
                        <div className="input-box">
                            <Lock size={18} />
                            <input
                                type="password"
                                name="confirmPassword"
                                value={form.confirmPassword}
                                onChange={handleChange}
                                placeholder="Confirm password"
                                required
                            />
                        </div>

                        <button className="register-btn" type="submit">
                            Create Account
                        </button>

                        <div className="divider">
                            <span></span>
                            <p>or continue with</p>
                            <span></span>
                        </div>

                        <div className="social-row">
                            <button type="button" className="social-btn">
                                G Google
                            </button>

                            <button type="button" className="social-btn">
                                GitHub
                            </button>
                        </div>

                        <p className="login-link">
                            Already have an account?
                            <Link to="/"> Login</Link>
                        </p>
                    </form>
                </div>
            </div>
        </div>
    );
}

export default Register;