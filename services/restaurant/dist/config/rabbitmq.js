import amqp from "amqplib";
let channel;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const requireEnv = (name) => {
    const value = process.env[name];
    if (!value)
        throw new Error(`Missing required environment variable ${name}`);
    return value;
};
/**
 * Connects to RabbitMQ, retrying so the service survives RabbitMQ
 * starting a little later than the service itself.
 */
export const connectRabbitMQ = async (retries = 10, delayMs = 3000) => {
    const url = requireEnv("RABBITMQ_URL");
    for (let attempt = 1; attempt <= retries; attempt++) {
        try {
            const connection = await amqp.connect(url);
            const ch = await connection.createChannel();
            for (const queue of [requireEnv("PAYMENT_QUEUE"), requireEnv("RIDER_QUEUE"), requireEnv("ORDER_READY_QUEUE")]) {
                await ch.assertQueue(queue, { durable: true });
            }
            connection.on("error", (err) => console.error("RabbitMQ connection error:", err.message));
            connection.on("close", () => {
                console.error("RabbitMQ connection closed");
                channel = undefined;
            });
            channel = ch;
            console.log("🐇 connected To Rabbitmq(restaurant service)");
            return ch;
        }
        catch (error) {
            console.error(`RabbitMQ connection attempt ${attempt}/${retries} failed: ${error.message}`);
            if (attempt === retries)
                throw error;
            await sleep(delayMs);
        }
    }
    throw new Error("Unable to connect to RabbitMQ");
};
export const getChannel = () => {
    if (!channel) {
        throw new Error("RabbitMQ channel is not available");
    }
    return channel;
};
