// src/components/AppShell.tsx

import type { ReactNode } from "react";

import Image from "next/image";
import Link from "next/link";

import {
    Activity,
    CalendarClock,
    Headphones,
    History,
    LayoutDashboard,
    ListMusic,
    Music2,
    Radio,
    Settings2,
    TimerReset,
} from "lucide-react";

import {
    hasRadioPermission,
} from "@/lib/session";

import type {
    ManagerSession,
    RadioPermission,
} from "@/lib/types";

import { InstallButton } from "./InstallButton";
import { LogoutButton } from "./LogoutButton";

import styles from "./AppShell.module.scss";

type NavigationItem = {
    href: string;
    label: string;
    icon: typeof LayoutDashboard;
    permissions: readonly RadioPermission[];
};

const navigation: NavigationItem[] = [
    {
        href: "/dashboard",
        label: "Painel",
        icon: LayoutDashboard,
        permissions: [
            "canViewRadioDashboard",
        ],
    },
    {
        href: "/operador",
        label: "Modo Operador",
        icon: Headphones,
        permissions: [
            "canViewRadioLibrary",
            "canViewRadioSchedules",
        ],
    },
    {
        href: "/autodj",
        label: "AutoDJ",
        icon: Radio,
        permissions: [
            "canManageAutoDj",
        ],
    },
    {
        href: "/playlists",
        label: "Playlists",
        icon: ListMusic,
        permissions: [
            "canViewRadioPlaylists",
        ],
    },
    {
        href: "/biblioteca",
        label: "Biblioteca",
        icon: Music2,
        permissions: [
            "canViewRadioLibrary",
        ],
    },
    {
        href: "/agenda",
        label: "Agenda",
        icon: CalendarClock,
        permissions: [
            "canViewRadioSchedules",
        ],
    },
    {
        href: "/intervalos",
        label: "Intervalos",
        icon: TimerReset,
        permissions: [
            "canViewRadioIntervals",
        ],
    },
    {
        href: "/configuracoes",
        label: "Configurações",
        icon: Settings2,
        permissions: [
            "canManageRadioSettings",
        ],
    },
    {
        href: "/historico",
        label: "Histórico",
        icon: History,
        permissions: [
            "canViewRadioAudit",
        ],
    },
];

type AppShellProps = {
    session: ManagerSession;
    children: ReactNode;
};

export function AppShell({
    session,
    children,
}: AppShellProps) {
    const allowedNavigation =
        navigation.filter(
            (item) =>
                item.permissions.some(
                    (permission) =>
                        hasRadioPermission(
                            session.user,
                            permission,
                        ),
                ),
        );

    return (
        <div className={styles.layout}>
            <aside className={styles.sidebar}>
                <div className={styles.brand}>
                    <Image
                        src="/brand/logo.png"
                        alt="LHP"
                        width={54}
                        height={54}
                    />

                    <div>
                        <strong>
                            LHP Radio
                        </strong>

                        <span>
                            Manager
                        </span>
                    </div>
                </div>

                <nav>
                    {allowedNavigation.map(
                        ({
                            href,
                            label,
                            icon: Icon,
                        }) => (
                            <Link
                                key={href}
                                href={href}
                            >
                                <Icon size={19} />

                                {label}
                            </Link>
                        ),
                    )}
                </nav>

                <div className={styles.sidebarBottom}>
                    <InstallButton />

                    <div className={styles.user}>
                        <span>
                            {session.user.name}
                        </span>

                        <small>
                            {session.project.name}
                        </small>
                    </div>

                    <LogoutButton />
                </div>
            </aside>

            <main className={styles.main}>
                <header className={styles.topbar}>
                    <div>
                        <Activity size={18} />

                        <span>
                            Sistema protegido pelo Painel LHP
                        </span>
                    </div>

                    <span className={styles.online}>
                        ACESSO ATIVO
                    </span>
                </header>

                <div className={styles.content}>
                    {children}
                </div>
            </main>
        </div>
    );
}