import { useState } from "react";
import axios from "axios";
import "../styles/AuthPages.css";
function ForgotPassword() {
    const [email, setEmail] = useState("");
    const [link, setLink] = useState("");

    const submit = async (e) => {
        e.preventDefault();

        const res = await axios.post(
            "http://localhost:8000/auth/forgot-password",
            { email }
        );

        setLink(res.data.reset_link);
    };

    return (
        <div className="auth-container">
            <form onSubmit={submit}>
                <h2>Forgot Password</h2>

                <input
                    type="email"
                    placeholder="Enter Email"
                    value={email}
                    onChange={(e) =>
                        setEmail(e.target.value)
                    }
                />

                <button type="submit">
                    Generate Reset Link
                </button>

                {link && (
                    <div>
                        <p>Reset Link:</p>
                        <a href={link}>{link}</a>
                    </div>
                )}
            </form>
        </div>
    );
}

export default ForgotPassword;