// src/app/(manager)/configuracoes/SettingsClient.tsx

"use client";

import {
    Activity,
    Antenna,
    Gauge,
    Headphones,
    KeyRound,
    LockKeyhole,
    Radio,
    RefreshCw,
    Server,
    Settings,
    ShieldCheck,
} from "lucide-react";

import {
    useCallback,
    useEffect,
    useState,
} from "react";

import styles from "./styles.module.scss";

type SettingsStatusResponse = {
    ok?: boolean;

    connections?: {
        ftp?: boolean;
        sonicPanel?: boolean;
    };

    radio?: {
        streamPort?: string;
        listenersLimit?: string;
        bitrateLimit?: string;
        timezone?: string;
    };

    security?: {
        credentialsProtected?: boolean;
        signedRequests?: boolean;
    };

    error?: string;
};

function ConnectionStatus({
    connected,
}: {
    connected: boolean;
}) {
    return (
        <span
            className={
                connected
                    ? styles.statusOnline
                    : styles.statusOffline
            }
        >
            <Activity size={13} />

            {connected
                ? "Conectado"
                : "Desconectado"}
        </span>
    );
}

export default function SettingsClient() {
    const [data, setData] =
        useState<SettingsStatusResponse | null>(
            null,
        );

    const [loading, setLoading] =
        useState(true);

    const [error, setError] =
        useState("");

    /* =========================================================
       CARREGA DIAGNÓSTICO
    ========================================================= */

    const loadSettings =
        useCallback(async () => {
            setLoading(true);
            setError("");

            try {
                const response =
                    await fetch(
                        "/api/radio/settings/status",
                        {
                            method: "GET",
                            cache: "no-store",
                        },
                    );

                const responseText =
                    await response.text();

                let responseData:
                    SettingsStatusResponse;

                try {
                    responseData =
                        JSON.parse(
                            responseText,
                        ) as SettingsStatusResponse;
                } catch {
                    responseData = {
                        error:
                            responseText.trim() ||
                            "Não foi possível consultar as configurações.",
                    };
                }

                if (!response.ok) {
                    throw new Error(
                        responseData.error ||
                        "Não foi possível consultar as configurações.",
                    );
                }

                setData(responseData);
            } catch (requestError) {
                setError(
                    requestError instanceof Error
                        ? requestError.message
                        : "Não foi possível consultar as configurações.",
                );
            } finally {
                setLoading(false);
            }
        }, []);

    useEffect(() => {
        void loadSettings();
    }, [loadSettings]);

    return (
        <div className={styles.page}>
            {/* =====================================================
          CABEÇALHO
      ===================================================== */}

            <header className={styles.header}>
                <div>
                    <div className={styles.headerTop}>
                        <div className={styles.headerIcon}>
                            <Settings size={21} />
                        </div>

                        <h1 className={styles.pageTitle}>
                            Configurações da rádio
                        </h1>
                    </div>

                    <p className={styles.pageSubtitle}>
                        Consulte conexões, limites operacionais e
                        proteções do serviço da rádio.
                    </p>
                </div>

                <button
                    type="button"
                    className={styles.refreshButton}
                    disabled={loading}
                    onClick={() =>
                        void loadSettings()
                    }
                >
                    <RefreshCw
                        size={17}
                        className={
                            loading
                                ? styles.spin
                                : undefined
                        }
                    />

                    {loading
                        ? "Consultando..."
                        : "Atualizar diagnóstico"}
                </button>
            </header>

            {/* =====================================================
          ERRO
      ===================================================== */}

            {error && (
                <div className={styles.errorMessage}>
                    {error}
                </div>
            )}

            {/* =====================================================
          CARREGAMENTO
      ===================================================== */}

            {!error &&
                loading &&
                !data && (
                    <div
                        className={
                            styles.statusMessage
                        }
                    >
                        <RefreshCw
                            size={18}
                            className={styles.spin}
                        />

                        <span>
                            Consultando as configurações da rádio...
                        </span>
                    </div>
                )}

            {data && (
                <>
                    {/* =================================================
              CONEXÕES
          ================================================= */}

                    <section className={styles.section}>
                        <div
                            className={
                                styles.sectionHeader
                            }
                        >
                            <div
                                className={
                                    styles.sectionTitleArea
                                }
                            >
                                <div
                                    className={
                                        styles.sectionIcon
                                    }
                                >
                                    <Activity size={18} />
                                </div>

                                <div>
                                    <h2
                                        className={
                                            styles.sectionTitle
                                        }
                                    >
                                        Conexões
                                    </h2>

                                    <p
                                        className={
                                            styles.sectionDescription
                                        }
                                    >
                                        Serviços responsáveis pela comunicação
                                        com a rádio.
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className={styles.connectionGrid}>
                            <article className={styles.card}>
                                <div className={styles.cardHeader}>
                                    <div className={styles.icon}>
                                        <Server size={22} />
                                    </div>

                                    <ConnectionStatus
                                        connected={Boolean(
                                            data.connections?.ftp,
                                        )}
                                    />
                                </div>

                                <span className={styles.cardLabel}>
                                    SERVIÇO
                                </span>

                                <h3>
                                    Servidor FTP
                                </h3>

                                <p>
                                    Comunicação utilizada para gerenciar
                                    playlists e arquivos MP3.
                                </p>
                            </article>

                            <article className={styles.card}>
                                <div className={styles.cardHeader}>
                                    <div className={styles.icon}>
                                        <Radio size={22} />
                                    </div>

                                    <ConnectionStatus
                                        connected={Boolean(
                                            data.connections
                                                ?.sonicPanel,
                                        )}
                                    />
                                </div>

                                <span className={styles.cardLabel}>
                                    PAINEL DA RÁDIO
                                </span>

                                <h3>
                                    SonicPanel
                                </h3>

                                <p>
                                    Comunicação responsável pelo AutoDJ,
                                    agenda e intervalos.
                                </p>
                            </article>
                        </div>
                    </section>

                    {/* =================================================
              LIMITES
          ================================================= */}

                    <section className={styles.section}>
                        <div
                            className={
                                styles.sectionHeader
                            }
                        >
                            <div
                                className={
                                    styles.sectionTitleArea
                                }
                            >
                                <div
                                    className={
                                        styles.sectionIcon
                                    }
                                >
                                    <Gauge size={18} />
                                </div>

                                <div>
                                    <h2
                                        className={
                                            styles.sectionTitle
                                        }
                                    >
                                        Limites da rádio
                                    </h2>

                                    <p
                                        className={
                                            styles.sectionDescription
                                        }
                                    >
                                        Parâmetros operacionais configurados
                                        para a transmissão.
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className={styles.grid}>
                            <article className={styles.metricCard}>
                                <div className={styles.metricIcon}>
                                    <Antenna size={21} />
                                </div>

                                <span
                                    className={
                                        styles.metricLabel
                                    }
                                >
                                    PORTA
                                </span>

                                <h3>
                                    Porta da transmissão
                                </h3>

                                <strong
                                    className={
                                        styles.value
                                    }
                                >
                                    {data.radio
                                        ?.streamPort ||
                                        "-"}
                                </strong>
                            </article>

                            <article className={styles.metricCard}>
                                <div className={styles.metricIcon}>
                                    <Headphones size={21} />
                                </div>

                                <span
                                    className={
                                        styles.metricLabel
                                    }
                                >
                                    OUVINTES
                                </span>

                                <h3>
                                    Limite de ouvintes
                                </h3>

                                <strong
                                    className={
                                        styles.value
                                    }
                                >
                                    {data.radio
                                        ?.listenersLimit ||
                                        "-"}
                                </strong>
                            </article>

                            <article className={styles.metricCard}>
                                <div className={styles.metricIcon}>
                                    <Gauge size={21} />
                                </div>

                                <span
                                    className={
                                        styles.metricLabel
                                    }
                                >
                                    QUALIDADE
                                </span>

                                <h3>
                                    Limite de bitrate
                                </h3>

                                <strong
                                    className={
                                        styles.value
                                    }
                                >
                                    {data.radio
                                        ?.bitrateLimit
                                        ? `${data.radio.bitrateLimit} kbps`
                                        : "-"}
                                </strong>
                            </article>
                        </div>
                    </section>

                    {/* =================================================
              SEGURANÇA
          ================================================= */}

                    <section className={styles.section}>
                        <div
                            className={
                                styles.sectionHeader
                            }
                        >
                            <div
                                className={
                                    styles.sectionTitleArea
                                }
                            >
                                <div
                                    className={
                                        styles.sectionIcon
                                    }
                                >
                                    <ShieldCheck
                                        size={18}
                                    />
                                </div>

                                <div>
                                    <h2
                                        className={
                                            styles.sectionTitle
                                        }
                                    >
                                        Segurança
                                    </h2>

                                    <p
                                        className={
                                            styles.sectionDescription
                                        }
                                    >
                                        Proteções utilizadas na comunicação
                                        entre os serviços.
                                    </p>
                                </div>
                            </div>
                        </div>

                        <article className={styles.securityCard}>
                            <div className={styles.securityHeader}>
                                <div
                                    className={
                                        styles.securityMainIcon
                                    }
                                >
                                    <ShieldCheck
                                        size={24}
                                    />
                                </div>

                                <div>
                                    <span
                                        className={
                                            styles.securityBadge
                                        }
                                    >
                                        PROTEÇÃO ATIVA
                                    </span>

                                    <h3>
                                        Comunicação protegida
                                    </h3>

                                    <p>
                                        Informações sensíveis permanecem no
                                        ambiente seguro do servidor.
                                    </p>
                                </div>
                            </div>

                            <div className={styles.securityList}>
                                <div className={styles.securityItem}>
                                    <div
                                        className={
                                            styles.securityIcon
                                        }
                                    >
                                        <LockKeyhole
                                            size={19}
                                        />
                                    </div>

                                    <div>
                                        <strong>
                                            Credenciais protegidas
                                        </strong>

                                        <span>
                                            Credenciais de FTP e SonicPanel não
                                            são enviadas ao navegador.
                                        </span>
                                    </div>
                                </div>

                                <div className={styles.securityItem}>
                                    <div
                                        className={
                                            styles.securityIcon
                                        }
                                    >
                                        <KeyRound
                                            size={19}
                                        />
                                    </div>

                                    <div>
                                        <strong>
                                            Requisições assinadas
                                        </strong>

                                        <span>
                                            As requisições entre o Manager e o
                                            Bridge são assinadas.
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </article>
                    </section>
                </>
            )}
        </div>
    );
}