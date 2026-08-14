// src/app/(operator)/layout.tsx

import type { ReactNode } from "react";

import { redirect } from "next/navigation";

import { OperatorShell } from "@/components/OperatorShell";

import {
    hasRadioPermission,
    requireManagerSession,
} from "@/lib/session";

type OperatorLayoutProps = {
    children: ReactNode;
};

export default async function OperatorLayout({
    children,
}: OperatorLayoutProps) {
    const session =
        await requireManagerSession();

    const canUseOperator =
        hasRadioPermission(
            session.user,
            "canViewRadioLibrary",
        ) ||
        hasRadioPermission(
            session.user,
            "canViewRadioSchedules",
        );

    if (!canUseOperator) {
        redirect("/sem-permissao");
    }

    return (
        <OperatorShell
            session={session}
        >
            {children}
        </OperatorShell>
    );
}