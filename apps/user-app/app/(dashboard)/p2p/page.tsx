import { SendCard } from "../../../components/SendCard";
import { P2PTransfers, type Transfer } from "../../../components/P2PTransfers";
import prisma from "@repo/db/client";
import { getServerSession } from "next-auth";
import { authOptions } from "../../lib/auth";

export default async function(){
    const transfers = await getp2pTransfer();
    return (
        <div className="w-full">
            <SendCard/>
            <div>
                <div className="pt-4">
                    <P2PTransfers transfers={transfers}/>
                </div>
            </div>
        </div>
    )
}

async function getp2pTransfer() {
    const session = await getServerSession(authOptions);
    const userId=Number(session?.user?.id)
    if (!userId) return [];
    const txns = await prisma.p2pTransfer.findMany({
        where: { OR: [{ fromUserId: userId }, { toUserId: userId }] },
        include: {
            fromUser: { select: { name: true, number: true } },
            toUser: { select: { name: true, number: true } },
        },
        orderBy: { timestamp: "desc" },
        take: 20,
    });

    return txns.map((t):Transfer => {
        const sent = t.fromUserId === userId;
        const other = sent ? t.toUser : t.fromUser;
        return {
            id: t.id,
            time: t.timestamp,
            amount: t.amount,
            direction: sent ? "sent" : "received",
            otherPerson: other.name ?? other.number,
        };
    });
}