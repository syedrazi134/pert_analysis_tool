"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const cors_1 = __importDefault(require("cors"));
const dotenv_1 = __importDefault(require("dotenv"));
const express_1 = __importDefault(require("express"));
const db_1 = __importDefault(require("./config/db"));
const errorHandler_1 = __importDefault(require("./middleware/errorHandler"));
const aiRoutes_1 = __importDefault(require("./routes/aiRoutes"));
const costRoutes_1 = __importDefault(require("./routes/costRoutes"));
const reportRoutes_1 = __importDefault(require("./routes/reportRoutes"));
const uploadRoutes_1 = __importDefault(require("./routes/uploadRoutes"));
// Load environment variables from .env file
dotenv_1.default.config();
const app = (0, express_1.default)();
const PORT = process.env.PORT || 5000;
// ── Middleware ────────────────────────────────────────────────────────────────
app.use((0, cors_1.default)({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express_1.default.json());
app.use(express_1.default.urlencoded({ extended: true }));
// ── Routes ────────────────────────────────────────────────────────────────────
app.use('/api/costs', costRoutes_1.default);
app.use('/api/upload', uploadRoutes_1.default);
app.use('/api/ai', aiRoutes_1.default);
app.use('/api/report', reportRoutes_1.default);
// Health-check endpoint
app.get('/health', (_req, res) => res.json({ status: 'OK', timestamp: new Date() }));
// ── Global Error Handler ──────────────────────────────────────────────────────
app.use(errorHandler_1.default);
// ── Bootstrap ─────────────────────────────────────────────────────────────────
const start = async () => {
    await (0, db_1.default)();
    app.listen(PORT, () => {
        console.log(`🚀 Server running at http://localhost:${PORT}`);
        console.log(`📊 Cost Analysis API ready`);
    });
};
start();
