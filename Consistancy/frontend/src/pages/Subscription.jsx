import { useEffect, useState } from "react";
import API from "../services/api";
import "../styles/Subscription.css";

function Subscription() {
    const [sub, setSub] = useState(null);

    useEffect(() => {
        loadSubscription();
    }, []);

    const loadSubscription = async () => {
        const res = await API.get("/subscription/me");
        setSub(res.data);
    };

    const loadRazorpay = () => {
        return new Promise((resolve) => {
            const script = document.createElement("script");
            script.src = "https://checkout.razorpay.com/v1/checkout.js";
            script.onload = () => resolve(true);
            script.onerror = () => resolve(false);
            document.body.appendChild(script);
        });
    };

    const payNow = async () => {
        const loaded = await loadRazorpay();

        if (!loaded) {
            alert("Razorpay failed to load");
            return;
        }

        const orderRes = await API.post("/payment/create-order");

        const options = {
            key: orderRes.data.key_id,
            amount: orderRes.data.order.amount,
            currency: "INR",
            name: "Consistency Engine",
            description: "PRO Monthly Subscription",
            order_id: orderRes.data.order.id,

            
            

            handler: async function (response) {
                await API.post("/payment/verify", response);

                alert("Payment successful. PRO activated.");
                loadSubscription();
            },

            theme: {
                color: "#2563eb",
            },
        };

        const razorpay = new window.Razorpay(options);
        razorpay.open();
    };

    return (
        <div className="subscription-page">
            <h1>Subscription</h1>

            <div className="subscription-card">
                <h2>Current Plan</h2>

                <p>
                    Plan: <strong>{sub?.plan}</strong>
                </p>

                <p>
                    Exports Used:{" "}
                    <strong>{sub?.exports_used}</strong>
                </p>

                <p>
                    Subscription End:{" "}
                    <strong>
                        {sub?.subscription_end || "Not active"}
                    </strong>
                </p>
            </div>

            <div className="pricing-card">
                <h2>PRO Plan</h2>

                <h3>₹100 / month</h3>

                <ul>
                    <li>Unlimited exports</li>
                    <li>Unlimited consistency reports</li>
                    <li>User mapping reports</li>
                    <li>GPay / UPI payment</li>
                </ul>

                <button onClick={payNow}>
                    Pay ₹100 with GPay / UPI
                </button>
            </div>
        </div>
    );
}

export default Subscription;