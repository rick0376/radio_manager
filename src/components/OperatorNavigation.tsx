// src/components/OperatorNavigation.tsx

"use client";

import Link from "next/link";

import {
    CalendarClock,
    Home,
    Music2,
} from "lucide-react";

import { usePathname } from "next/navigation";

import styles from "./OperatorShell.module.scss";

type OperatorNavigationProps = {
    canUseLibrary: boolean;
    canUseSchedules: boolean;
};

export function OperatorNavigation({
    canUseLibrary,
    canUseSchedules,
}: OperatorNavigationProps) {
    const pathname = usePathname();

    const isHome =
        pathname === "/operador";

    const isMusic =
        pathname.startsWith(
            "/operador/musicas",
        );

    const isSchedule =
        pathname.startsWith(
            "/operador/programacao",
        );

    return (
        <nav className={styles.navigation}>
            <Link
                href="/operador"
                className={
                    isHome
                        ? styles.activeLink
                        : undefined
                }
            >
                <Home size={19} />

                Início
            </Link>

            {canUseLibrary && (
                <Link
                    href="/operador/musicas"
                    className={
                        isMusic
                            ? styles.activeLink
                            : undefined
                    }
                >
                    <Music2 size={19} />

                    Músicas
                </Link>
            )}

            {canUseSchedules && (
                <Link
                    href="/operador/programacao"
                    className={
                        isSchedule
                            ? styles.activeLink
                            : undefined
                    }
                >
                    <CalendarClock
                        size={19}
                    />

                    Programação
                </Link>
            )}
        </nav>
    );
}