// src/app/(manager)/historico/HistoryClient.tsx

"use client";

import {
    AlertTriangle,
    CalendarDays,
    CheckCircle2,
    Filter,
    History,
    RefreshCw,
    RotateCcw,
    Trash2,
    X,
    XCircle,
} from "lucide-react";

import {
    useCallback,
    useEffect,
    useMemo,
    useState,
} from "react";

import styles from "./styles.module.scss";

type AuditRecord = {
    id: string;
    createdAt: string;

    actor: {
        id: string;
        name: string;
        username: string;
    };

    action: string;
    resource: string;
    method: string;
    path: string;
    statusCode: number;
    success: boolean;
};

type AuditResponse = {
    ok?: boolean;
    total?: number;
    records?: AuditRecord[];
    error?: string;
};

function formatDateTime(
    value: string,
) {
    const date = new Date(value);

    if (
        Number.isNaN(
            date.getTime(),
        )
    ) {
        return value;
    }

    return new Intl.DateTimeFormat(
        "pt-BR",
        {
            timeZone:
                "America/Sao_Paulo",
            dateStyle: "short",
            timeStyle: "medium",
        },
    ).format(date);
}

type HistoryClientProps = {
    canClearHistory: boolean;
};

export default function HistoryClient({
    canClearHistory,
}: HistoryClientProps) {
    const [records, setRecords] =
        useState<AuditRecord[]>([]);

    const [total, setTotal] =
        useState(0);

    const [loading, setLoading] =
        useState(true);

    const [clearing, setClearing] =
        useState(false);

    const [error, setError] =
        useState("");

    const [success, setSuccess] =
        useState("");

    const [
        dateFilter,
        setDateFilter,
    ] =
        useState("");

    const [
        filterApplied,
        setFilterApplied,
    ] =
        useState("");

    const [
        showClearModal,
        setShowClearModal,
    ] =
        useState(false);

    /* =========================================================
       CARREGA HISTÓRICO
    ========================================================= */

    const loadHistory =
        useCallback(
            async (
                selectedDate = "",
            ) => {
                setLoading(true);
                setError("");
                setSuccess("");

                try {
                    const params =
                        new URLSearchParams();

                    params.set(
                        "limit",
                        "500",
                    );

                    if (selectedDate) {
                        params.set(
                            "date",
                            selectedDate,
                        );
                    }

                    const response =
                        await fetch(
                            `/api/radio/audit?${params.toString()}`,
                            {
                                method: "GET",
                                cache: "no-store",
                            },
                        );

                    const responseText =
                        await response.text();

                    let data:
                        AuditResponse;

                    try {
                        data =
                            JSON.parse(
                                responseText,
                            ) as AuditResponse;
                    } catch {
                        data = {
                            error:
                                responseText.trim() ||
                                "Não foi possível consultar o histórico.",
                        };
                    }

                    if (!response.ok) {
                        throw new Error(
                            data.error ||
                            "Não foi possível consultar o histórico.",
                        );
                    }

                    setRecords(
                        data.records || [],
                    );

                    setTotal(
                        data.total || 0,
                    );
                } catch (requestError) {
                    setError(
                        requestError instanceof
                            Error
                            ? requestError.message
                            : "Não foi possível consultar o histórico.",
                    );
                } finally {
                    setLoading(false);
                }
            },
            [],
        );

    useEffect(() => {
        void loadHistory();
    }, [loadHistory]);

    /* =========================================================
       RESUMO
    ========================================================= */

    const successfulRecords =
        useMemo(
            () =>
                records.filter(
                    (record) =>
                        record.success,
                ).length,
            [records],
        );

    const failedRecords =
        records.length -
        successfulRecords;

    /* =========================================================
       FILTRO
    ========================================================= */

    async function applyFilter() {
        setFilterApplied(
            dateFilter,
        );

        await loadHistory(
            dateFilter,
        );
    }

    async function clearFilter() {
        setDateFilter("");
        setFilterApplied("");

        await loadHistory("");
    }

    /* =========================================================
       LIMPAR HISTÓRICO
    ========================================================= */

    async function clearHistory() {
        if (!canClearHistory) {
            setError(
                "Você não possui permissão para limpar o histórico.",
            );

            return;
        }

        if (clearing) {
            return;
        }

        setClearing(true);
        setError("");
        setSuccess("");

        if (clearing) {
            return;
        }

        setClearing(true);
        setError("");
        setSuccess("");

        try {
            const response =
                await fetch(
                    "/api/radio/audit",
                    {
                        method:
                            "DELETE",
                    },
                );

            const responseText =
                await response.text();

            let data:
                AuditResponse;

            try {
                data =
                    JSON.parse(
                        responseText,
                    ) as AuditResponse;
            } catch {
                data = {
                    error:
                        responseText.trim() ||
                        "Não foi possível limpar o histórico.",
                };
            }

            if (!response.ok) {
                throw new Error(
                    data.error ||
                    "Não foi possível limpar o histórico.",
                );
            }

            setRecords([]);
            setTotal(0);

            setDateFilter("");
            setFilterApplied("");

            setShowClearModal(
                false,
            );

            setSuccess(
                "Histórico limpo com sucesso.",
            );
        } catch (requestError) {
            setError(
                requestError instanceof
                    Error
                    ? requestError.message
                    : "Não foi possível limpar o histórico.",
            );
        } finally {
            setClearing(false);
        }
    }

    /* =========================================================
       TELA
    ========================================================= */

    return (
        <div
            className={styles.page}
        >
            {/* =====================================================
          CABEÇALHO
      ===================================================== */}

            <header
                className={
                    styles.header
                }
            >
                <div>
                    <div
                        className={
                            styles.headerTop
                        }
                    >
                        <div
                            className={
                                styles.headerIcon
                            }
                        >
                            <History
                                size={21}
                            />
                        </div>

                        <h1
                            className={
                                styles.pageTitle
                            }
                        >
                            Histórico de alterações
                        </h1>
                    </div>

                    <p
                        className={
                            styles.pageSubtitle
                        }
                    >
                        Consulte quem alterou playlists,
                        músicas e programação da rádio.
                    </p>
                </div>

                <div
                    className={
                        styles.headerActions
                    }
                >
                    <button
                        type="button"
                        className={
                            styles.refreshButton
                        }
                        disabled={
                            loading ||
                            clearing
                        }
                        onClick={() =>
                            void loadHistory(
                                filterApplied,
                            )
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
                            ? "Atualizando..."
                            : "Atualizar"}
                    </button>

                    {canClearHistory && (
                        <button
                            type="button"
                            className={
                                styles.clearHistoryButton
                            }
                            disabled={
                                loading ||
                                clearing ||
                                total === 0
                            }
                            onClick={() =>
                                setShowClearModal(
                                    true,
                                )
                            }
                        >
                            <Trash2 size={17} />

                            Limpar histórico
                        </button>
                    )}
                </div>
            </header>

            {/* =====================================================
          MENSAGENS
      ===================================================== */}

            {error && (
                <div
                    className={
                        styles.error
                    }
                >
                    <XCircle
                        size={18}
                    />

                    <span>
                        {error}
                    </span>
                </div>
            )}

            {success && (
                <div
                    className={
                        styles.success
                    }
                >
                    <CheckCircle2
                        size={18}
                    />

                    <span>
                        {success}
                    </span>
                </div>
            )}

            {/* =====================================================
          FILTRO POR DATA
      ===================================================== */}

            <section
                className={
                    styles.filterCard
                }
            >
                <div
                    className={
                        styles.filterTitleArea
                    }
                >
                    <div
                        className={
                            styles.filterIcon
                        }
                    >
                        <Filter
                            size={19}
                        />
                    </div>

                    <div>
                        <span
                            className={
                                styles.eyebrow
                            }
                        >
                            FILTRO
                        </span>

                        <h2>
                            Filtrar histórico
                        </h2>

                        <p>
                            Selecione uma data para visualizar somente
                            as alterações realizadas naquele dia.
                        </p>
                    </div>
                </div>

                <div
                    className={
                        styles.filterControls
                    }
                >
                    <div
                        className={
                            styles.dateField
                        }
                    >
                        <CalendarDays
                            size={17}
                        />

                        <input
                            type="date"
                            value={
                                dateFilter
                            }
                            onChange={(
                                event,
                            ) =>
                                setDateFilter(
                                    event.target
                                        .value,
                                )
                            }
                            disabled={
                                loading ||
                                clearing
                            }
                        />
                    </div>

                    <button
                        type="button"
                        className={
                            styles.filterButton
                        }
                        disabled={
                            loading ||
                            clearing ||
                            !dateFilter
                        }
                        onClick={() =>
                            void applyFilter()
                        }
                    >
                        <Filter
                            size={16}
                        />

                        Filtrar
                    </button>

                    {filterApplied && (
                        <button
                            type="button"
                            className={
                                styles.removeFilterButton
                            }
                            disabled={
                                loading ||
                                clearing
                            }
                            onClick={() =>
                                void clearFilter()
                            }
                        >
                            <RotateCcw
                                size={16}
                            />

                            Limpar filtro
                        </button>
                    )}
                </div>
            </section>

            {/* =====================================================
          RESUMO
      ===================================================== */}

            <section
                className={
                    styles.summaryGrid
                }
            >
                <article
                    className={
                        styles.summaryCard
                    }
                >
                    <span>
                        {filterApplied
                            ? "Total na data"
                            : "Total registrado"}
                    </span>

                    <strong>
                        {total}
                    </strong>
                </article>

                <article
                    className={
                        styles.summaryCard
                    }
                >
                    <span>
                        Operações com sucesso
                    </span>

                    <strong>
                        {successfulRecords}
                    </strong>
                </article>

                <article
                    className={
                        styles.summaryCard
                    }
                >
                    <span>
                        Operações com falha
                    </span>

                    <strong>
                        {failedRecords}
                    </strong>
                </article>
            </section>

            {/* =====================================================
          FILTRO ATIVO
      ===================================================== */}

            {filterApplied && (
                <div
                    className={
                        styles.activeFilter
                    }
                >
                    <CalendarDays
                        size={15}
                    />

                    <span>
                        Exibindo registros de{" "}
                        <strong>
                            {new Date(
                                `${filterApplied}T12:00:00`,
                            ).toLocaleDateString(
                                "pt-BR",
                            )}
                        </strong>
                    </span>
                </div>
            )}

            {/* =====================================================
          TABELA
      ===================================================== */}

            <section
                className={
                    styles.tableWrapper
                }
            >
                {loading &&
                    records.length === 0 ? (
                    <div
                        className={
                            styles.emptyState
                        }
                    >
                        <RefreshCw
                            size={24}
                            className={
                                styles.spin
                            }
                        />

                        <strong>
                            Carregando histórico...
                        </strong>
                    </div>
                ) : null}

                {!loading &&
                    records.length === 0 &&
                    !error ? (
                    <div
                        className={
                            styles.emptyState
                        }
                    >
                        <History
                            size={29}
                        />

                        <strong>
                            {filterApplied
                                ? "Nenhuma alteração encontrada nesta data."
                                : "Nenhuma alteração foi registrada ainda."}
                        </strong>
                    </div>
                ) : null}

                {records.length >
                    0 ? (
                    <table
                        className={
                            styles.table
                        }
                    >
                        <thead>
                            <tr>
                                <th>
                                    Usuário
                                </th>

                                <th>
                                    Ação
                                </th>

                                <th>
                                    Recurso
                                </th>

                                <th>
                                    Data e hora
                                </th>

                                <th>
                                    Resultado
                                </th>
                            </tr>
                        </thead>

                        <tbody>
                            {records.map(
                                (record) => (
                                    <tr
                                        key={
                                            record.id
                                        }
                                    >
                                        <td>
                                            <span
                                                className={
                                                    styles.userName
                                                }
                                            >
                                                {
                                                    record
                                                        .actor
                                                        .name
                                                }
                                            </span>

                                            <span
                                                className={
                                                    styles.username
                                                }
                                            >
                                                @
                                                {
                                                    record
                                                        .actor
                                                        .username
                                                }
                                            </span>
                                        </td>

                                        <td>
                                            <span
                                                className={
                                                    styles.action
                                                }
                                            >
                                                {
                                                    record.action
                                                }
                                            </span>
                                        </td>

                                        <td>
                                            <span
                                                className={
                                                    styles.resource
                                                }
                                            >
                                                {
                                                    record.resource
                                                }
                                            </span>
                                        </td>

                                        <td
                                            className={
                                                styles.dateCell
                                            }
                                        >
                                            {formatDateTime(
                                                record.createdAt,
                                            )}
                                        </td>

                                        <td>
                                            <span
                                                className={
                                                    record.success
                                                        ? styles.statusSuccess
                                                        : styles.statusError
                                                }
                                            >
                                                {record.success ? (
                                                    <CheckCircle2
                                                        size={
                                                            14
                                                        }
                                                    />
                                                ) : (
                                                    <XCircle
                                                        size={
                                                            14
                                                        }
                                                    />
                                                )}

                                                {record.success
                                                    ? "Sucesso"
                                                    : `Falha ${record.statusCode}`}
                                            </span>
                                        </td>
                                    </tr>
                                ),
                            )}
                        </tbody>
                    </table>
                ) : null}
            </section>

            {/* =====================================================
          MODAL LIMPAR HISTÓRICO
      ===================================================== */}

            {canClearHistory &&
                showClearModal && (
                    <div
                        className={
                            styles.modalBackdrop
                        }
                        onMouseDown={(
                            event,
                        ) => {
                            if (
                                event.target ===
                                event.currentTarget &&
                                !clearing
                            ) {
                                setShowClearModal(
                                    false,
                                );
                            }
                        }}
                    >
                        <section
                            className={
                                styles.modal
                            }
                            role="dialog"
                            aria-modal="true"
                            aria-labelledby="clearHistoryTitle"
                        >
                            <button
                                type="button"
                                className={
                                    styles.modalClose
                                }
                                disabled={
                                    clearing
                                }
                                onClick={() =>
                                    setShowClearModal(
                                        false,
                                    )
                                }
                                aria-label="Fechar"
                            >
                                <X size={18} />
                            </button>

                            <div
                                className={
                                    styles.modalIcon
                                }
                            >
                                <Trash2
                                    size={25}
                                />
                            </div>

                            <span
                                className={
                                    styles.modalBadge
                                }
                            >
                                LIMPEZA DO HISTÓRICO
                            </span>

                            <h2
                                id="clearHistoryTitle"
                                className={
                                    styles.modalTitle
                                }
                            >
                                Limpar todo o histórico?
                            </h2>

                            <p
                                className={
                                    styles.modalText
                                }
                            >
                                Todos os registros de alterações da rádio
                                serão removidos.
                            </p>

                            <div
                                className={
                                    styles.modalWarning
                                }
                            >
                                <AlertTriangle
                                    size={19}
                                />

                                <div>
                                    <strong>
                                        Atenção
                                    </strong>

                                    <span>
                                        Esta operação é permanente e não poderá
                                        ser desfeita.
                                    </span>
                                </div>
                            </div>

                            <div
                                className={
                                    styles.modalActions
                                }
                            >
                                <button
                                    type="button"
                                    className={
                                        styles.cancelButton
                                    }
                                    disabled={
                                        clearing
                                    }
                                    onClick={() =>
                                        setShowClearModal(
                                            false,
                                        )
                                    }
                                >
                                    Cancelar
                                </button>

                                <button
                                    type="button"
                                    className={
                                        styles.confirmDeleteButton
                                    }
                                    disabled={
                                        clearing
                                    }
                                    onClick={() =>
                                        void clearHistory()
                                    }
                                >
                                    {clearing ? (
                                        <>
                                            <RefreshCw
                                                size={17}
                                                className={
                                                    styles.spin
                                                }
                                            />

                                            Limpando...
                                        </>
                                    ) : (
                                        <>
                                            <Trash2
                                                size={17}
                                            />

                                            Limpar histórico
                                        </>
                                    )}
                                </button>
                            </div>
                        </section>
                    </div>
                )}
        </div>
    );
}