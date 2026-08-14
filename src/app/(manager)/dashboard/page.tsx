// src/app/(manager)/dashboard/page.tsx

import Link from "next/link";

import {
    Activity,
    ArrowRight,
    CalendarDays,
    Clock3,
    Headphones,
    History,
    Library,
    ListMusic,
    RadioTower,
    Settings,
    SlidersHorizontal,
} from "lucide-react";

import type {
    LucideIcon,
} from "lucide-react";

import {
    hasRadioPermission,
    requirePermission,
} from "@/lib/session";

import type {
    RadioPermission,
} from "@/lib/types";

import { Overview } from "./Overview";

import styles from "./styles.module.scss";

type DashboardModule = {
    title: string;
    description: string;
    status: string;
    href: string;
    permissions: readonly RadioPermission[];
    icon: LucideIcon;
};

const modules: DashboardModule[] = [
    {
        title: "Modo Operador",
        description:
            "Interface simplificada para músicas e programação da rádio.",
        status: "FÁCIL",
        href: "/operador",
        permissions: [
            "canViewRadioLibrary",
            "canViewRadioSchedules",
        ],
        icon: Headphones,
    },
    {
        title: "AutoDJ",
        description:
            "Acompanhe o status e controle a transmissão.",
        status: "DISPONÍVEL",
        href: "/autodj",
        permissions: [
            "canManageAutoDj",
        ],
        icon: RadioTower,
    },
    {
        title: "Playlists",
        description:
            "Crie e organize as playlists da rádio.",
        status: "DISPONÍVEL",
        href: "/playlists",
        permissions: [
            "canViewRadioPlaylists",
        ],
        icon: ListMusic,
    },
    {
        title: "Biblioteca",
        description:
            "Envie e gerencie os arquivos MP3.",
        status: "DISPONÍVEL",
        href: "/biblioteca",
        permissions: [
            "canViewRadioLibrary",
        ],
        icon: Library,
    },
    {
        title: "Agenda",
        description:
            "Programe playlists em datas e horários específicos.",
        status: "DISPONÍVEL",
        href: "/agenda",
        permissions: [
            "canViewRadioSchedules",
        ],
        icon: CalendarDays,
    },
    {
        title: "Intervalos",
        description:
            "Configure vinhetas, comerciais e interrupções automáticas.",
        status: "DISPONÍVEL",
        href: "/intervalos",
        permissions: [
            "canViewRadioIntervals",
        ],
        icon: Clock3,
    },
    {
        title: "Configurações",
        description:
            "Consulte conexões, limites e segurança da rádio.",
        status: "DISPONÍVEL",
        href: "/configuracoes",
        permissions: [
            "canManageRadioSettings",
        ],
        icon: Settings,
    },
    {
        title: "Histórico",
        description:
            "Consulte ações e alterações realizadas no sistema.",
        status: "DISPONÍVEL",
        href: "/historico",
        permissions: [
            "canViewRadioAudit",
        ],
        icon: History,
    },
];

export default async function Page() {
    const session =
        await requirePermission(
            "canViewRadioDashboard",
        );

    const allowedModules =
        modules.filter(
            (module) =>
                module.permissions.some(
                    (permission) =>
                        hasRadioPermission(
                            session.user,
                            permission,
                        ),
                ),
        );

    const canViewAutoDj =
        hasRadioPermission(
            session.user,
            "canManageAutoDj",
        );

    const canViewPlaylists =
        hasRadioPermission(
            session.user,
            "canViewRadioPlaylists",
        );

    const canViewLibrary =
        hasRadioPermission(
            session.user,
            "canViewRadioLibrary",
        );

    return (
        <div className={styles.dashboard}>
            <header className={styles.header}>
                <div className={styles.headerTop}>
                    <div className={styles.headerIcon}>
                        <Activity size={20} />
                    </div>

                    <h1 className={styles.title}>
                        Painel da rádio
                    </h1>
                </div>

                <p className={styles.subtitle}>
                    Acompanhe o status da rádio e acesse os módulos
                    liberados para o seu usuário.
                </p>
            </header>

            <Overview
                canViewAutoDj={
                    canViewAutoDj
                }
                canViewPlaylists={
                    canViewPlaylists
                }
                canViewLibrary={
                    canViewLibrary
                }
            />

            <section className={styles.section}>
                <div className={styles.sectionHeader}>
                    <div>
                        <div className={styles.sectionTitleArea}>
                            <div className={styles.sectionIcon}>
                                <SlidersHorizontal
                                    size={17}
                                />
                            </div>

                            <div>
                                <h2 className={styles.sectionTitle}>
                                    Acesso rápido
                                </h2>

                                <p className={styles.sectionDescription}>
                                    Gerencie os recursos disponíveis
                                    para sua rádio.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                <div className={styles.moduleGrid}>
                    {allowedModules.map(
                        (module) => {
                            const Icon =
                                module.icon;

                            return (
                                <Link
                                    key={
                                        module.title
                                    }
                                    href={
                                        module.href
                                    }
                                    className={
                                        styles.moduleCard
                                    }
                                >
                                    <div className={styles.moduleTop}>
                                        <div className={styles.moduleIcon}>
                                            <Icon
                                                size={20}
                                            />
                                        </div>

                                        <span className={styles.statusPill}>
                                            {
                                                module.status
                                            }
                                        </span>
                                    </div>

                                    <h3 className={styles.moduleTitle}>
                                        {module.title}
                                    </h3>

                                    <p className={styles.moduleDescription}>
                                        {
                                            module.description
                                        }
                                    </p>

                                    <div className={styles.moduleFooter}>
                                        <span>
                                            Módulo
                                        </span>

                                        <span className={styles.openText}>
                                            Abrir

                                            <ArrowRight
                                                size={14}
                                            />
                                        </span>
                                    </div>
                                </Link>
                            );
                        },
                    )}
                </div>
            </section>
        </div>
    );
}