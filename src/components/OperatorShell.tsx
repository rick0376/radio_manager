// src/components/OperatorShell.tsx

import type { ReactNode } from "react";

import Image from "next/image";

import {
    hasRadioPermission,
} from "@/lib/session";

import type {
    ManagerSession,
} from "@/lib/types";

import { LogoutButton } from "./LogoutButton";
import { OperatorNavigation } from "./OperatorNavigation";

import styles from "./OperatorShell.module.scss";

type OperatorShellProps = {
    session: ManagerSession;
    children: ReactNode;
};

export function OperatorShell({
    session,
    children,
}: OperatorShellProps) {
    const canUseLibrary =
        hasRadioPermission(
            session.user,
            "canViewRadioLibrary",
        );

    const canUseSchedules =
        hasRadioPermission(
            session.user,
            "canViewRadioSchedules",
        );

    return (
        <div className={styles.layout}>
            <header className={styles.header}>
                <div className={styles.brand}>
                    <Image
                        src="/brand/logo.png"
                        alt="LHP Radio"
                        width={48}
                        height={48}
                    />

                    <div>
                        <strong>
                            LHP Radio
                        </strong>

                        <span>
                            Área de Operação
                        </span>
                    </div>
                </div>

                <div
                    className={
                        styles.headerActions
                    }
                >
                    <div className={styles.user}>
                        <span>
                            Olá,{" "}
                            <strong>
                                {session.user.name}
                            </strong>
                        </span>

                        <small>
                            Área simplificada
                        </small>
                    </div>

                    <LogoutButton />
                </div>
            </header>

            <OperatorNavigation
                canUseLibrary={
                    canUseLibrary
                }
                canUseSchedules={
                    canUseSchedules
                }
            />

            <main className={styles.main}>
                {children}
            </main>
        </div>
    );
}