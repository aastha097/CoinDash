import { Card } from "@repo/ui/card"

export type Transfer={
    id:number,
    time: Date,
    // TODO: Can the type of `status` be more specific?
    otherPerson: string,
    direction:"sent"|"received"
    amount: number
}
export const P2PTransfers = ({ transfers }: { transfers: Transfer[] })=> {
    if (!transfers.length) {
        return <Card title="Recent Transfers">
            <div className="text-center pb-8 pt-8">
                No Recent transfers
            </div>
        </Card>
    }
    return <Card title="Recent Transfers">
        <div className="pt-2">
            {transfers.map(t => <div className="flex justify-between">
                <div>
                    <div className="text-sm">
                        Received INR
                    </div>
                    <div className="text-slate-600 text-xs">
                        {t.time.toDateString()}
                    </div>
                </div>
                <div className="flex flex-col justify-center">
                    + Rs {t.amount / 100}
                </div>

            </div>)}
        </div>
    </Card>
}