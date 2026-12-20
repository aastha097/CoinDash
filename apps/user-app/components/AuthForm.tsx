"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";

export function AuthForm({ mode }: { mode: "signin" | "signup" }) {
    const isSignup = mode === "signup";
    const [name, setName] = useState("");
    const [phone, setPhone] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");

        if (isSignup && name.trim().length < 2) return setError("Enter your name");
        if (!/^\d{10}$/.test(phone)) return setError("Enter a 10-digit phone number");
        if (!password) return setError("Enter a password");
        setLoading(true);
        const res = await signIn("credentials", {
            name: name.trim(),
            phone,
            password,
            redirect: false,
        });
        setLoading(false);

        if (res?.error) {
            setError(
                isSignup
                    ? "This number is already registered with a different password. Try signing in."
                    : "Wrong phone number or password"
            );
            return;
        }
        router.push("/dashboard");
        router.refresh();
    };

    const input =
        "w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#6a51a6]";

    return (
        <div className="flex min-h-screen items-center justify-center bg-slate-100 p-4">
            <form onSubmit={handleSubmit} className="w-full max-w-sm space-y-4 rounded-lg bg-white p-6 shadow">
                <h1 className="text-2xl font-bold text-[#6a51a6]">
                    {isSignup ? "Create your account" : "Welcome back"}
                </h1>

                {isSignup && (
                    <div>
                        <label className="mb-1 block text-sm font-medium">Name</label>
                        <input className={input} value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" />
                    </div>
                )}
                <div>
                    <label className="mb-1 block text-sm font-medium">Phone number</label>
                    <input className={input} value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="10 digits" inputMode="numeric" />
                </div>
                <div>
                    <label className="mb-1 block text-sm font-medium">Password</label>
                    <input className={input} type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" />
                </div>

                {error && <p className="text-sm text-red-600">{error}</p>}

                <button disabled={loading} className="w-full rounded-md bg-[#6a51a6] py-2 text-sm font-semibold text-white disabled:opacity-60">
                    {loading ? "Please wait..." : isSignup ? "Sign up" : "Sign in"}
                </button>

                <p className="text-center text-sm text-slate-600">
                    {isSignup ? "Already have an account? " : "New here? "}
                    <Link href={isSignup ? "/signin" : "/signup"} className="font-semibold text-[#6a51a6] underline">
                        {isSignup ? "Sign in" : "Create an account"}
                    </Link>
                </p>
            </form>
        </div>
    );
}