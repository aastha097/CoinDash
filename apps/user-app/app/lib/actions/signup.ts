"use server";

import bcrypt from "bcrypt";
import db from "@repo/db/client";

export async function signup(input: { name: string; phone: string; password: string }) {
    const name = input.name.trim();
    const phone = input.phone.trim();

    if (name.length < 2) return { ok: false, message: "Enter your name" };
    if (!/^\d{10}$/.test(phone)) return { ok: false, message: "Enter a 10-digit phone number" };
    if (input.password.length < 6) return { ok: false, message: "Password must be at least 6 characters" };

    const existing = await db.user.findFirst({ where: { number: phone } });
    if (existing) return { ok: false, message: "This number is already registered. Sign in instead." };

    const hashed = await bcrypt.hash(input.password, 10);
    try {
        await db.user.create({
            data: {
                name,
                number: phone,
                password: hashed,
                Balance: { create: { amount: 0, locked: 0 } }, // every user starts with a balance row
            },
        });
        return { ok: true, message: "Account created" };
    } catch (e) {
        console.error(e);
        return { ok: false, message: "Could not create your account" };
    }
}