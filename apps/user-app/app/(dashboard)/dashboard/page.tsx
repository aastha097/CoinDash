import Link from "next/link";
import { Card } from "@repo/ui/card";
import prisma from "@repo/db/client";
import { getServerSession } from "next-auth";
import { authOptions } from "../../lib/auth";

const rs = (paise: number) =>
    "Rs " + (paise / 100).toLocaleString("en-IN", { maximumFractionDigits: 2 });

type Activity = {
    key: string;
    label: string;
    time: Date;
    amount: number;
    sign: "+" | "-";
    status?: string;
};

async function getDashboardData(userId: number) {
    const monthStart = new Date();
    monthStart.setDate(1);
    monthStart.setHours(0, 0, 0, 0);

    const [user, balance, added, sent, received, pending, onramps, transfers] = await Promise.all([
        prisma.user.findUnique({ where: { id: userId }, select: { name: true } }),
        prisma.balance.findFirst({ where: { userId } }),
        prisma.onRampTransaction.aggregate({
            _sum: { amount: true },
            where: { userId, status: "Success", startTime: { gte: monthStart } },
        }),
        prisma.p2pTransfer.aggregate({
            _sum: { amount: true },
            where: { fromUserId: userId, timestamp: { gte: monthStart } },
        }),
        prisma.p2pTransfer.aggregate({
            _sum: { amount: true },
            where: { toUserId: userId, timestamp: { gte: monthStart } },
        }),
        prisma.onRampTransaction.count({ where: { userId, status: "Processing" } }),
        prisma.onRampTransaction.findMany({
            where: { userId },
            orderBy: { startTime: "desc" },
            take: 5,
        }),
        prisma.p2pTransfer.findMany({
            where: { OR: [{ fromUserId: userId }, { toUserId: userId }] },
            include: {
                fromUser: { select: { name: true, number: true } },
                toUser: { select: { name: true, number: true } },
            },
            orderBy: { timestamp: "desc" },
            take: 5,
        }),
    ]);

    const activity: Activity[] = [
        ...onramps.map((t): Activity => ({
            key: "on" + t.id,
            label: `Added from ${t.provider}`,
            time: t.startTime,
            amount: t.amount,
            sign: "+",
            status: t.status,
        })),
        ...transfers.map((t): Activity => {
            const sentByMe = t.fromUserId === userId;
            const other = sentByMe ? t.toUser : t.fromUser;
            return {
                key: "p2p" + t.id,
                label: `${sentByMe ? "Sent to" : "Received from"} ${other.name ?? other.number}`,
                time: t.timestamp,
                amount: t.amount,
                sign: sentByMe ? "-" : "+",
            };
        }),
    ]
        .sort((a, b) => b.time.getTime() - a.time.getTime())
        .slice(0, 5);

    return {
        name: user?.name,
        available: balance?.amount ?? 0,
        locked: balance?.locked ?? 0,
        added: added._sum.amount ?? 0,
        sent: sent._sum.amount ?? 0,
        received: received._sum.amount ?? 0,
        pending,
        activity,
    };
}

const Stat = ({ title, value, color = "" }: { title: string; value: string; color?: string }) => (
    <div className="rounded-lg border bg-white p-4">
        <p className="text-xs text-slate-500">{title}</p>
        <p className={`pt-1 text-xl font-semibold ${color}`}>{value}</p>
    </div>
);

export default async function Page() {
    const session = await getServerSession(authOptions);
    const userId = Number(session?.user?.id);
    if (!userId) return <div className="p-6">Please sign in.</div>;

    const d = await getDashboardData(userId);

    return (
        <div className="w-full space-y-4 pt-5">
            <h1 className="text-2xl font-bold text-[#6a51a6]">
                Welcome back{d.name ? `, ${d.name}` : ""}
            </h1>

            {d.pending > 0 && (
                <div className="rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
                    {d.pending} add-money {d.pending === 1 ? "transaction is" : "transactions are"} still processing.
                </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
                <Card title="Balance">
                    <div className="pt-2">
                        <p className="text-3xl font-bold">{rs(d.available)}</p>
                        <p className="pt-1 text-sm text-slate-500">
                            Locked: {rs(d.locked)} · Total: {rs(d.available + d.locked)}
                        </p>
                    </div>
                </Card>

                <Card title="Quick actions">
                    <div className="flex gap-3 pt-2">
                        <Link href="/transfer" className="rounded-md bg-[#6a51a6] px-4 py-2 text-sm font-semibold text-white">
                            Add money
                        </Link>
                        <Link href="/p2p" className="rounded-md border border-[#6a51a6] px-4 py-2 text-sm font-semibold text-[#6a51a6]">
                            Send money
                        </Link>
                    </div>
                </Card>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
                <Stat title="Added this month" value={rs(d.added)} />
                <Stat title="Sent this month" value={rs(d.sent)} color="text-red-600" />
                <Stat title="Received this month" value={rs(d.received)} color="text-green-600" />
            </div>

            <Card title="Recent activity">
                {d.activity.length === 0 ? (
                    <div className="py-8 text-center text-slate-500">Nothing yet. Add money to get started.</div>
                ) : (
                    <div className="pt-2">
                        {d.activity.map((a) => (
                            <div key={a.key} className="flex justify-between py-1.5">
                                <div>
                                    <p className="text-sm">{a.label}</p>
                                    <p className="text-xs text-slate-500">
                                        {a.time.toDateString()}
                                        {a.status && a.status !== "Success" ? ` · ${a.status}` : ""}
                                    </p>
                                </div>
                                <p className={a.sign === "+" ? "text-green-600" : "text-red-600"}>
                                    {a.sign} {rs(a.amount)}
                                </p>
                            </div>
                        ))}
                    </div>
                )}
            </Card>
        </div>
    );
}