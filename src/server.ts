import bodyParser from "body-parser";
import * as dotenv from "dotenv";
import express from "express";
import rateLimit from "express-rate-limit";
import helmet from "helmet";
import moment from "moment-timezone";
import morgan from "morgan";
import passport from "passport";
import { RedisStore } from "rate-limit-redis";
import { v4 as uuidv4 } from "uuid";
import { createRequiredBullWorkers } from "./bullMQ/consumer";
import { sendEmailQueue } from "./bullMQ/producer";
import deserializeUser from "./middlewares/deserializeUser";
import { logError, logInfo } from "./utils/logtail";
import { prom, trackRequestMetrics } from "./utils/metrics";
import { getRedisClient, initiateRedis } from "./utils/redis-client";
const envFile =
    process.env.NODE_ENV == "development"
        ? `.env.development`
        : process.env.NODE_ENV == "staging"
        ? ".env.staging"
        : ".env.production";
dotenv.config({ path: envFile });
const app = (module.exports = express());
const { createBullBoard } = require("@bull-board/api");
const { BullMQAdapter } = require("@bull-board/api/bullMQAdapter");
const { ExpressAdapter } = require("@bull-board/express");
const session = require("express-session");
const LocalStrategy = require("passport-local").Strategy;
const { ensureLoggedIn } = require("connect-ensure-login");

import authRoutes from "./routes/auth.route";
import publicRoutes from "./routes/public.route";

app.set("trust proxy", 1);

app.use(bodyParser.urlencoded({ extended: true, limit: "100mb" }));
app.use(bodyParser.json({ limit: "100mb" }));

app.use(helmet());
app.use(deserializeUser);

initiateRedis();

const limiter = rateLimit({
    store: new RedisStore({
        sendCommand: async (...args: string[]) =>
            (await getRedisClient()).sendCommand(args),
    }),
    max: 200,
    windowMs: 60 * 1000,
    keyGenerator: (req, res) => req.header("x-forwarded-for"),
});

app.use(limiter);

createRequiredBullWorkers();

passport.use(
    new LocalStrategy(function (username, password, cb) {
        if (
            username === process.env.BULL_UI_USERNAME &&
            password === process.env.BULL_UI_PASSWORD
        ) {
            return cb(null, { user: "bull-board" });
        }
        return cb(null, false);
    }),
);

passport.serializeUser((user, cb) => {
    cb(null, user);
});

passport.deserializeUser((user, cb) => {
    cb(null, user);
});

app.use(passport.initialize());

app.use(trackRequestMetrics);

app.use(
    morgan(function (tokens, req, res) {
        const t = moment();
        const body = {
            method: tokens.method(req, res),
            requestId: req.id,
            url: tokens.url(req, res),
            status: Number(tokens.status(req, res)),
            responseTime: Number(tokens["response-time"](req, res)),
            contentLength: Number(tokens.res(req, res, "content-length")),
            timestamp: t.valueOf(),
            humanfriendlyTime: t.format("DD MMM YY, hh:mm A"),
            ISTFriendlyTime: t.tz("Asia/Kolkata").format("DD MMM YY, hh:mm A"),
            ipAddress:
                req.headers["x-forwarded-for"] || req.socket.remoteAddress,
        };
        logInfo("HTTPRequest", body);
        return JSON.stringify(body);
    }),
);

app.use((req, res, next) => {
    // Adding unique id to request
    req["id"] = uuidv4();
    next();
});

app.use("/v1/auth", authRoutes);
app.use("/v1/public", publicRoutes);

const serverAdapter = new ExpressAdapter();
serverAdapter.setBasePath("/ui");

app.set("views", __dirname + "/views");
app.set("view engine", "ejs");

app.use(
    session({
        secret: process.env.PASSPORT_SECRET,
        saveUninitialized: true,
        resave: true,
    }),
);

createBullBoard({
    queues: [new BullMQAdapter(sendEmailQueue)],
    serverAdapter: serverAdapter,
});

app.use(passport.initialize({}));
app.use(passport.session({}));

app.get("/ui/login", (req, res) => {
    res.render("login", { invalid: req.query.invalid === "true" });
});

app.post(
    "/ui/login",
    passport.authenticate("local", {
        failureRedirect: "/ui/login?invalid=true",
    }),
    (req, res) => {
        res.redirect("/ui");
    },
);

app.use(
    "/ui",
    ensureLoggedIn({ redirectTo: "/ui/login" }),
    serverAdapter.getRouter(),
);

app.use((err, req, res, next) => {
    console.error(err.stack);
    logError(err.message, { requestId: req.id, stack: err.stack });
    res.status(500).json({ success: false, error: "Something went wrong" });
});

app.listen(Number(process.env.PORT) || 4000, () => {
    console.log("Server running");
});

prom.collectDefaultMetrics({
    prefix: process.env.METRICS_PREFIX || "nodejs_backend_template_",
});
