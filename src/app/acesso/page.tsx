// src/app/acesso/page.tsx

import { redirect } from "next/navigation";

import {
    hasRadioPermission,
    requireManagerSession,
} from "@/lib/session";

export default async function AccessPage() {
    const session =
        await requireManagerSession();

    const canViewDashboard =
        hasRadioPermission(
            session.user,
            "canViewRadioDashboard",
        );

    if (canViewDashboard) {
        redirect("/dashboard");
    }

    const canUseOperator =
        hasRadioPermission(
            session.user,
            "canViewRadioLibrary",
        ) ||
        hasRadioPermission(
            session.user,
            "canViewRadioSchedules",
        );

    if (canUseOperator) {
        redirect("/operador");
    }

    redirect("/sem-permissao");
}