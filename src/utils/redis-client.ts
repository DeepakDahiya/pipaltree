import { createClient } from "redis";

let redisClient = null;
let isConnecting = false;

export const initiateRedis = async () => {
    try {
        if (isConnecting) return;
        isConnecting = true;

        redisClient = createClient({
            url: process.env.REDIS_URL,
            socket: {
                reconnectStrategy: retries => {
                    // Exponential backoff with maximum 30 second delay
                    const delay = Math.min(Math.pow(2, retries) * 100, 30000);
                    console.log(`Redis reconnecting in ${delay}ms...`);
                    return delay;
                },
            },
        });

        redisClient.on("error", err => {
            console.log("Redis Client Error", err);
        });

        redisClient.on("reconnecting", () => {
            console.log("Redis client reconnecting...");
        });

        redisClient.on("connect", () => {
            console.log("REDIS CONNECTED");
        });

        try {
            await redisClient.connect();
        } catch (err) {
            console.log("Failed to connect to Redis initially:", err.message);
        }
    } catch (err) {
        console.log("Redis initialization error:", err.message);
    } finally {
        isConnecting = false;
    }
};

export const getRedisClient = async () => {
    if (!redisClient || !redisClient.isOpen) {
        try {
            await initiateRedis();
        } catch (err) {
            console.log("Error getting Redis client:", err.message);
        }
    }
    return redisClient;
};
