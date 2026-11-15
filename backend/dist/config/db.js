"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const child_process_1 = require("child_process");
const fs_1 = __importDefault(require("fs"));
const mongoose_1 = __importDefault(require("mongoose"));
const path_1 = __importDefault(require("path"));
/**
 * Common Windows installation paths for MongoDB Server mongod.exe
 */
const COMMON_MONGOD_PATHS = [
    'C:\\Program Files\\MongoDB\\Server\\9.0\\bin\\mongod.exe',
    'C:\\Program Files\\MongoDB\\Server\\8.0\\bin\\mongod.exe',
    'C:\\Program Files\\MongoDB\\Server\\7.0\\bin\\mongod.exe',
    'C:\\Program Files\\MongoDB\\Server\\6.0\\bin\\mongod.exe',
];
/**
 * Attempts to launch local mongod binary if installed and local connection is refused.
 */
const tryStartLocalMongod = async () => {
    const mongodPath = COMMON_MONGOD_PATHS.find((p) => fs_1.default.existsSync(p));
    if (!mongodPath)
        return false;
    const dbDir = path_1.default.resolve(__dirname, '../../data/db');
    if (!fs_1.default.existsSync(dbDir)) {
        fs_1.default.mkdirSync(dbDir, { recursive: true });
    }
    console.log(`ℹ️ Auto-starting local MongoDB server from: ${mongodPath}...`);
    try {
        const proc = (0, child_process_1.spawn)(mongodPath, ['--dbpath', dbDir, '--bind_ip', '127.0.0.1', '--port', '27017'], {
            detached: true,
            stdio: 'ignore',
        });
        proc.unref();
        // Allow mongod 2.5 seconds to initialize storage engine & bind port
        await new Promise((resolve) => setTimeout(resolve, 2500));
        return true;
    }
    catch (err) {
        console.warn(`[Auto-start MongoDB Warning] ${err.message}`);
        return false;
    }
};
/**
 * Connect to MongoDB with automatic retry, IPv4 enforcement, and auto-start fallback.
 */
const connectDB = async () => {
    let uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/cost_analysis';
    // Ensure localhost is mapped to 127.0.0.1 on Windows to prevent IPv6 ::1 lookup issues
    if (uri.startsWith('mongodb://localhost:')) {
        uri = uri.replace('mongodb://localhost:', 'mongodb://127.0.0.1:');
    }
    const connectOptions = {
        serverSelectionTimeoutMS: 4000,
        family: 4, // Force IPv4
    };
    try {
        const conn = await mongoose_1.default.connect(uri, connectOptions);
        console.log(`✅ MongoDB Connection Successful: ${conn.connection.host}:${conn.connection.port || 27017}/${conn.connection.name}`);
    }
    catch (error) {
        console.warn(`⚠️ Primary MongoDB connection attempt failed: ${error.message}`);
        // If connecting to local machine, try launching mongod.exe
        if (uri.includes('127.0.0.1') || uri.includes('localhost')) {
            const started = await tryStartLocalMongod();
            if (started) {
                try {
                    const conn = await mongoose_1.default.connect(uri, connectOptions);
                    console.log(`✅ MongoDB Auto-Started & Connection Successful: ${conn.connection.host}:${conn.connection.port || 27017}/${conn.connection.name}`);
                    return;
                }
                catch (retryError) {
                    console.error(`❌ Second connection attempt failed: ${retryError.message}`);
                }
            }
        }
        console.error('\n======================================================');
        console.error('❌ Could not connect to MongoDB.');
        console.error(`Target URI: ${uri}`);
        console.error('\nHow to resolve:');
        console.error('  1. Run: "npm run mongo" in the backend directory.');
        console.error('  2. Or double click: run-dev.bat in the root folder.');
        console.error('  3. Or configure a MongoDB Atlas cloud URI in backend/.env');
        console.error('======================================================\n');
        process.exit(1);
    }
};
exports.default = connectDB;
