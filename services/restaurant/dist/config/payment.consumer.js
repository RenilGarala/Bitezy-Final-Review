import axios from "axios";
import Order from "../models/Order.js";
import Cart from "../models/Cart.js";
import { getChannel } from "./rabbitmq.js";
export const startPaymentConsumer = async () => {
    const channel = getChannel();
    await channel.consume(process.env.PAYMENT_QUEUE, async (msg) => {
        if (!msg)
            return;
        let event;
        try {
            event = JSON.parse(msg.content.toString());
        }
        catch {
            console.error("❌ Payment consumer: dropping malformed message");
            channel.nack(msg, false, false);
            return;
        }
        try {
            if (event.type !== "PAYMENT_SUCCESS") {
                channel.ack(msg);
                return;
            }
            const { orderId } = event.data;
            const order = await Order.findOneAndUpdate({
                _id: orderId,
                paymentStatus: { $ne: "paid" },
            }, {
                $set: {
                    paymentStatus: "paid",
                    status: "placed",
                },
                $unset: {
                    expiresAt: 1,
                },
            }, { new: true });
            if (!order) {
                channel.ack(msg);
                return;
            }
            console.log("✅Order Placed:", order._id);
            // Payment confirmed -> now it is safe to empty the customer's cart
            await Cart.deleteMany({ userId: order.userId });
            try {
                await axios.post(`${process.env.REALTIME_SERVICE}/api/v1/internal/emit`, {
                    event: "order:new",
                    room: `restaurant:${order.restaurantId}`,
                    payload: {
                        orderId: order._id,
                    },
                }, {
                    headers: {
                        "x-internal-key": process.env.INTERNAL_SERVICE_KEY,
                    },
                });
            }
            catch (error) {
                // The order is already marked paid; a missed live notification
                // must not cause the payment event to be re-processed.
                console.error("⚠️ Failed to notify restaurant:", error.message);
            }
            channel.ack(msg);
        }
        catch (error) {
            console.error("❌ Payment consumer error:", error);
            // Retry once (e.g. transient DB error), then drop to avoid a poison loop
            channel.nack(msg, false, !msg.fields.redelivered);
        }
    });
};
