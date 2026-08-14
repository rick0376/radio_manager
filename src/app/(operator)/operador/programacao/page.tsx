// src/app/(operator)/operador/programacao/page.tsx

import {
    hasRadioPermission,
    requirePermission,
} from "@/lib/session";

import OperatorScheduleClient from "./OperatorScheduleClient";

export default async function Page() {
    const session =
        await requirePermission(
            "canViewRadioSchedules",
        );

    return (
        <OperatorScheduleClient
            canCreate={hasRadioPermission(
                session.user,
                "canCreateRadioSchedules",
            )}
            canEdit={hasRadioPermission(
                session.user,
                "canEditRadioSchedules",
            )}
            canDelete={hasRadioPermission(
                session.user,
                "canDeleteRadioSchedules",
            )}
        />
    );
}