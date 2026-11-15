"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const db_1 = __importDefault(require("./config/db"));
const runTest = async () => {
    console.log('🔍 Testing MongoDB connection with current configuration...');
    console.log(`📡 URI: ${process.env.MONGODB_URI}`);
    await (0, db_1.default)();
    console.log('🎉 SUCCESS: MongoDB connection is active and ready to handle queries!');
    process.exit(0);
};
runTest();
