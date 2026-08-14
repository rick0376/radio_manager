// src/app/(manager)/intervalos/page.tsx

import {
    hasRadioPermission,
    requirePermission,
} from "@/lib/session";

import IntervalClient from "./IntervalClient";

export default async function Page() {
    const session = await requirePermission(
        "canViewRadioIntervals",
    );

    const canCreate = hasRadioPermission(
        session.user,
        "canCreateRadioIntervals",
    );

    const canEdit = hasRadioPermission(
        session.user,
        "canEditRadioIntervals",
    );

    const canDelete = hasRadioPermission(
        session.user,
        "canDeleteRadioIntervals",
    );

    return (
        <IntervalClient
            canCreate={canCreate}
            canEdit={canEdit}
            canDelete={canDelete}
        />
    );
}