// src/app/(manager)/layout.tsx

import type { ReactNode } from "react";

import { AppShell } from "@/components/AppShell";
import { requireManagerSession } from "@/lib/session";

type ManagerLayoutProps = {
    children: ReactNode;
};

export default async function ManagerLayout({
    children,
}: ManagerLayoutProps) {
    const session = await requireManagerSession();

    return (
        <AppShell session={session}>
            {children}
        </AppShell>
    );
}