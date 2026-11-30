import axios from "axios";
import Stripe from "stripe";
import { razorpay } from "../config/razorpay.js";
import { verifyRazorpaySignature } from "../config/verifyRazorpay.js";
import { publishPaymentSuccess } from "../config/payment.producer.js";
let stripeClient = null;
const getStripe = () => {
    if (!process.env.STRIPE_SECRET_KEY) {
        throw new Error("STRIPE_SECRET_KEY is not configured");
    }
    if (!stripeClient) {
        stripeClient = new Stripe(process.env.STRIPE_SECRET_KEY);
    }
    return stripeClient;
};
const fetchPayableOrder = async (orderId) => {
    const { data } = await axios.get(`${process.env.RESTAURANT_SERVICE}/api/order/payment/${orderId}`, {
        headers: {
            "x-internal-key": process.env.INTERNAL_SERVICE_KEY,
        },
    });
    return data;
};
const errorMessage = (error, fallback) => error?.response?.data?.message || error?.error?.description || fallback;
export const createRazorpayOrder = async (req, res) => {
    try {
        const { orderId } = req.body;
        if (!orderId) {
            return res.status(400).json({ message: "orderId is required" });
        }
        const order = await fetchPayableOrder(orderId);
        const razorpayOrder = await razorpay.orders.create({
            amount: Math.round(order.amount * 100),
            currency: "INR",
            receipt: orderId,
        });
        res.json({
            razorpayOrderId: razorpayOrder.id,
            key: process.env.RAZORPAY_KEY_ID,
        });
    }
    catch (error) {
        console.error("Razorpay create order failed:", error?.message || error);
        res.status(error?.response?.status || 500).json({
            message: errorMessage(error, "Failed to create Razorpay order"),
        });
    }
};
export const verifyRazorpayPayment = async (req, res) => {
    try {
        const { razorpay_order_id, razorpay_payment_id, razorpay_signature, orderId, } = req.body;
        if (!razorpay_order_id ||
            !razorpay_payment_id ||
            !razorpay_signature ||
            !orderId) {
            return res.status(400).json({ message: "Missing payment details" });
        }
        const isValid = verifyRazorpaySignature(razorpay_order_id, razorpay_payment_id, razorpay_signature);
        if (!isValid) {
            return res.status(400).json({
                message: "Payment verification failed",
            });
        }
        await publishPaymentSuccess({
            orderId,
            paymentId: razorpay_payment_id,
            provider: "razorpay",
        });
        res.json({
            message: "Payment verified successfully",
        });
    }
    catch (error) {
        console.error("Razorpay verify failed:", error?.message || error);
        res.status(500).json({ message: "Payment verification failed" });
    }
};
export const payWithStripe = async (req, res) => {
    try {
        const { orderId } = req.body;
        if (!orderId) {
            return res.status(400).json({ message: "orderId is required" });
        }
        const order = await fetchPayableOrder(orderId);
        const session = await getStripe().checkout.sessions.create({
            payment_method_types: ["card"],
            mode: "payment",
            line_items: [
                {
                    price_data: {
                        currency: "inr",
                        product_data: {
                            name: "Bitezy food order",
                        },
                        unit_amount: Math.round(order.amount * 100),
                    },
                    quantity: 1,
                },
            ],
            metadata: {
                orderId,
            },
            success_url: `${process.env.FRONTEND_URL}/ordersuccess?session_id={CHECKOUT_SESSION_ID}`,
            cancel_url: `${process.env.FRONTEND_URL}/checkout`,
        });
        res.json({
            url: session.url,
        });
    }
    catch (error) {
        console.error("Stripe session failed:", error?.message || error);
        res.status(error?.response?.status || 500).json({
            message: errorMessage(error, "stripe payment failed"),
        });
    }
};
export const verifyStripe = async (req, res) => {
    const { sessionId } = req.body;
    if (!sessionId) {
        return res.status(400).json({ message: "sessionId is required" });
    }
    try {
        const session = await getStripe().checkout.sessions.retrieve(sessionId);
        // Only a completed, paid checkout session may mark the order as paid
        if (!session || session.payment_status !== "paid") {
            return res.status(400).json({
                message: "Payment not completed",
            });
        }
        const orderId = session.metadata?.orderId;
        if (!orderId) {
            return res.status(400).json({
                message: "orderid not found in stripe session",
            });
        }
        await publishPaymentSuccess({
            orderId,
            paymentId: sessionId,
            provider: "stripe",
        });
        res.json({
            message: "payment verified successfully",
            orderId,
        });
    }
    catch (error) {
        console.error("Stripe verify failed:", error?.message || error);
        res.status(500).json({
            message: "stripe payment verification failed",
        });
    }
};
