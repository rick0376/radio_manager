// src/app/(manager)/historico/page.tsx

import {
    hasRadioPermission,
    requirePermission,
} from "@/lib/session";

import HistoryClient from "./HistoryClient";

export default async function Page() {
    const session =
        await requirePermission(
            "canViewRadioAudit",
        );

    const canClearHistory =
        hasRadioPermission(
            session.user,
            "canClearRadioAudit",
        );

    return (
        <HistoryClient
            canClearHistory={
                canClearHistory
            }
        />
    );
}