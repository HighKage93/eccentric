"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerUser = registerUser;
exports.loginUser = loginUser;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const User_1 = require("../models/User");
const JWT_SECRET = process.env.JWT_SECRET || 'secret';
const JWT_EXPIRES_IN = '5h';
async function registerUser(name, email, password) {
    const existing = await User_1.User.findOne({ email });
    if (existing)
        throw new Error('Email already registered');
    const user = new User_1.User({ name, email, password });
    await user.save();
    const token = signToken({ userId: user.id, email: user.email });
    return { token, user: { id: user.id, name: user.name, email: user.email } };
}
async function loginUser(email, password) {
    const user = await User_1.User.findOne({ email });
    if (!user)
        throw new Error('Invalid email or password');
    const valid = await user.comparePassword(password);
    if (!valid)
        throw new Error('Invalid email or password');
    const token = signToken({ userId: user.id, email: user.email });
    return { token, user: { id: user.id, name: user.name, email: user.email } };
}
function signToken(payload) {
    return jsonwebtoken_1.default.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
}
//# sourceMappingURL=auth.service.js.map