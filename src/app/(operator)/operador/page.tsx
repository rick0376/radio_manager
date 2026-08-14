// src/app/(operator)/operador/page.tsx

import Link from "next/link";

import {
    CalendarClock,
    ChevronRight,
    Headphones,
    Music2,
    Radio,
    UploadCloud,
} from "lucide-react";

import {
    hasRadioPermission,
    requireManagerSession,
} from "@/lib/session";

import styles from "./styles.module.scss";

export default async function OperatorPage() {
    const session =
        await requireManagerSession();

    const canUseLibrary =
        hasRadioPermission(
            session.user,
            "canViewRadioLibrary",
        );

    const canUpload =
        hasRadioPermission(
            session.user,
            "canUploadRadioTracks",
        );

    const canUseSchedules =
        hasRadioPermission(
            session.user,
            "canViewRadioSchedules",
        );

    return (
        <div className={styles.page}>
            <header
                className={
                    styles.welcome
                }
            >
                <span
                    className={
                        styles.eyebrow
                    }
                >
                    ÁREA DE OPERAÇÃO
                </span>

                <h1>
                    Olá,{" "}
                    {session.user.name}
                </h1>

                <p>
                    Escolha abaixo o que você deseja
                    fazer na rádio.
                </p>
            </header>

            <section
                className={
                    styles.grid
                }
            >
                {canUseLibrary && (
                    <Link
                        href="/operador/musicas"
                        className={
                            styles.card
                        }
                    >
                        <div
                            className={
                                styles.cardIcon
                            }
                        >
                            <Music2
                                size={31}
                            />
                        </div>

                        <div
                            className={
                                styles.cardContent
                            }
                        >
                            <span>
                                MÚSICAS
                            </span>

                            <h2>
                                Músicas da rádio
                            </h2>

                            <p>
                                Veja as músicas existentes
                                nas playlists.
                            </p>
                        </div>

                        <ChevronRight
                            size={24}
                        />
                    </Link>
                )}

                {canUseLibrary && canUpload && (
                    <Link
                        href="/operador/musicas"
                        className={
                            styles.card
                        }
                    >
                        <div
                            className={
                                styles.cardIcon
                            }
                        >
                            <UploadCloud
                                size={31}
                            />
                        </div>

                        <div
                            className={
                                styles.cardContent
                            }
                        >
                            <span>
                                ENVIAR
                            </span>

                            <h2>
                                Enviar músicas
                            </h2>

                            <p>
                                Adicione novos arquivos MP3
                                à rádio.
                            </p>
                        </div>

                        <ChevronRight
                            size={24}
                        />
                    </Link>
                )}

                {canUseSchedules && (
                    <Link
                        href="/operador/programacao"
                        className={
                            styles.card
                        }
                    >
                        <div
                            className={
                                styles.cardIcon
                            }
                        >
                            <CalendarClock
                                size={31}
                            />
                        </div>

                        <div
                            className={
                                styles.cardContent
                            }
                        >
                            <span>
                                PROGRAMAÇÃO
                            </span>

                            <h2>
                                Horários da rádio
                            </h2>

                            <p>
                                Consulte e altere os horários
                                das playlists.
                            </p>
                        </div>

                        <ChevronRight
                            size={24}
                        />
                    </Link>
                )}
            </section>

            <section
                className={
                    styles.help
                }
            >
                <div>
                    <Headphones
                        size={24}
                    />

                    <div>
                        <strong>
                            Área simplificada
                        </strong>

                        <span>
                            Aqui aparecem apenas as funções
                            que você tem permissão para utilizar.
                        </span>
                    </div>
                </div>

                <Radio size={30} />
            </section>
        </div>
    );
}