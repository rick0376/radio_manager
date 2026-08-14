// src/app/(manager)/dashboard/Overview.tsx

"use client";

import Link from "next/link";

import {
    Activity,
    ArrowRight,
    Library,
    ListMusic,
    RadioTower,
} from "lucide-react";

import {
    useEffect,
    useState,
} from "react";

import styles from "./styles.module.scss";

type Data = {
    configured?: boolean;
    autodj?: string;
    playlists?: number;
    tracks?: number;
    message?: string;
    error?: string;
};

type OverviewProps = {
    canViewAutoDj: boolean;
    canViewPlaylists: boolean;
    canViewLibrary: boolean;
};

function getAutoDjStatus(
    status?: string,
) {
    if (status === "online") {
        return "Online";
    }

    if (status === "offline") {
        return "Offline";
    }

    return "Não identificado";
}

export function Overview({
    canViewAutoDj,
    canViewPlaylists,
    canViewLibrary,
}: OverviewProps) {
    const [data, setData] =
        useState<Data | null>(
            null,
        );

    const hasVisibleMetrics =
        canViewAutoDj ||
        canViewPlaylists ||
        canViewLibrary;

    useEffect(() => {
        if (!hasVisibleMetrics) {
            return;
        }

        fetch(
            "/api/radio/overview",
            {
                method: "GET",
                cache: "no-store",
            },
        )
            .then(
                async (response) => {
                    const responseData =
                        (await response.json()) as Data;

                    if (!response.ok) {
                        throw new Error(
                            responseData.error ||
                            "Falha ao consultar a rádio.",
                        );
                    }

                    setData(
                        responseData,
                    );
                },
            )
            .catch((error) => {
                setData({
                    error:
                        error instanceof Error
                            ? error.message
                            : "Falha ao consultar a rádio.",
                });
            });
    }, [hasVisibleMetrics]);

    if (!hasVisibleMetrics) {
        return null;
    }

    if (!data) {
        return (
            <div className={styles.stateBox}>
                Carregando resumo da rádio...
            </div>
        );
    }

    if (data.error) {
        return (
            <div className={styles.errorBox}>
                {data.error}
            </div>
        );
    }

    if (!data.configured) {
        return (
            <div className={styles.stateBox}>
                <strong>
                    Base do sistema pronta.
                </strong>

                <p>
                    {data.message}
                </p>
            </div>
        );
    }

    const autoDjStatus =
        getAutoDjStatus(
            data.autodj,
        );

    const autoDjOnline =
        data.autodj === "online";

    return (
        <section>
            <div className={styles.sectionHeader}>
                <div className={styles.sectionTitleArea}>
                    <div className={styles.sectionIcon}>
                        <Activity
                            size={17}
                        />
                    </div>

                    <div>
                        <h2 className={styles.sectionTitle}>
                            Resumo da rádio
                        </h2>

                        <p className={styles.sectionDescription}>
                            Informações principais da transmissão.
                        </p>
                    </div>
                </div>
            </div>

            <div className={styles.overviewGrid}>
                {canViewAutoDj && (
                    <Link
                        href="/autodj"
                        className={styles.metricCard}
                    >
                        <div className={styles.metricTop}>
                            <div className={styles.metricIcon}>
                                <RadioTower
                                    size={22}
                                />
                            </div>

                            <span className={styles.metricPill}>
                                STATUS
                            </span>
                        </div>

                        <div className={styles.metricContent}>
                            <p className={styles.metricLabel}>
                                AutoDJ
                            </p>

                            <p
                                className={`${styles.metricValue} ${autoDjOnline
                                        ? styles.metricValueOnline
                                        : data.autodj === "offline"
                                            ? styles.metricValueOffline
                                            : ""
                                    }`}
                            >
                                {autoDjStatus}
                            </p>
                        </div>

                        <div className={styles.metricFooter}>
                            <span>
                                Transmissão automática
                            </span>

                            <span className={styles.metricLink}>
                                Ver

                                <ArrowRight
                                    size={13}
                                />
                            </span>
                        </div>
                    </Link>
                )}

                {canViewPlaylists && (
                    <Link
                        href="/playlists"
                        className={styles.metricCard}
                    >
                        <div className={styles.metricTop}>
                            <div className={styles.metricIcon}>
                                <ListMusic
                                    size={22}
                                />
                            </div>

                            <span className={styles.metricPill}>
                                TOTAL
                            </span>
                        </div>

                        <div className={styles.metricContent}>
                            <p className={styles.metricLabel}>
                                Playlists
                            </p>

                            <p className={styles.metricValue}>
                                {typeof data.playlists === "number"
                                    ? data.playlists
                                    : 0}
                            </p>
                        </div>

                        <div className={styles.metricFooter}>
                            <span>
                                Playlists cadastradas
                            </span>

                            <span className={styles.metricLink}>
                                Ver

                                <ArrowRight
                                    size={13}
                                />
                            </span>
                        </div>
                    </Link>
                )}

                {canViewLibrary && (
                    <Link
                        href="/biblioteca"
                        className={styles.metricCard}
                    >
                        <div className={styles.metricTop}>
                            <div className={styles.metricIcon}>
                                <Library
                                    size={22}
                                />
                            </div>

                            <span className={styles.metricPill}>
                                TOTAL
                            </span>
                        </div>

                        <div className={styles.metricContent}>
                            <p className={styles.metricLabel}>
                                Biblioteca
                            </p>

                            <p className={styles.metricValue}>
                                {typeof data.tracks === "number"
                                    ? data.tracks
                                    : 0}
                            </p>
                        </div>

                        <div className={styles.metricFooter}>
                            <span>
                                Arquivos MP3
                            </span>

                            <span className={styles.metricLink}>
                                Ver

                                <ArrowRight
                                    size={13}
                                />
                            </span>
                        </div>
                    </Link>
                )}
            </div>
        </section>
    );
}