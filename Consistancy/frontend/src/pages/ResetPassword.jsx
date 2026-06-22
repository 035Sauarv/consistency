import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import axios from "axios";
import "../styles/AuthPages.css";
function ResetPassword() {
    const [password, setPassword] =
        useState("");

    const [message, setMessage] =
        useState("");

    const [searchParams] =
        useSearchParams();

    const token =
        searchParams.get("token");

    const submit = async (e) => {
        e.preventDefault();

        const res = await axios.post(
            "http://localhost:8000/auth/reset-password",
            {
                token,
                new_password: password,
            }
        );

        setMessage(res.data.message);
    };

    return (
        <div className="auth-container">
            <form onSubmit={submit}>
                <h2>Reset Password</h2>

                <input
                    type="password"
                    placeholder="New Password"
                    value={password}
                    onChange={(e) =>
                        setPassword(e.target.value)
                    }
                />

                <button type="submit">
                    Reset Password
                </button>

                {message && (
                    <p>{message}</p>
                )}
            </form>
        </div>
    );
}

export default ResetPassword;