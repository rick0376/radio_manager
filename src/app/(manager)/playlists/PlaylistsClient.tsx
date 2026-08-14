// src/app/(manager)/playlists/PlaylistsClient.tsx

"use client";

import {
    AlertTriangle,
    CalendarClock,
    Folder,
    FolderPlus,
    ListMusic,
    RefreshCw,
    Trash2,
    X,
} from "lucide-react";

import {
    FormEvent,
    useCallback,
    useEffect,
    useState,
} from "react";

import styles from "./styles.module.scss";

type Playlist = {
    name: string;
    modifiedAt: string | null;
};

type PlaylistsClientProps = {
    canCreate: boolean;
    canDelete: boolean;
};

export function PlaylistsClient({
    canCreate,
    canDelete,
}: PlaylistsClientProps) {
    const [list, setList] =
        useState<Playlist[]>([]);

    const [name, setName] =
        useState("");

    const [error, setError] =
        useState("");

    const [loading, setLoading] =
        useState(true);

    const [creating, setCreating] =
        useState(false);

    const [removing, setRemoving] =
        useState<string | null>(null);

    const [
        playlistToDelete,
        setPlaylistToDelete,
    ] =
        useState<string | null>(null);

    /* =========================================================
       CARREGA PLAYLISTS
    ========================================================= */

    const load = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const response =
                await fetch(
                    "/api/radio/playlists",
                    {
                        method: "GET",
                        cache: "no-store",
                    },
                );

            const data =
                await response.json();

            if (!response.ok) {
                throw new Error(
                    data.error ||
                    "Falha ao listar as playlists.",
                );
            }

            setList(
                Array.isArray(
                    data.playlists,
                )
                    ? data.playlists
                    : [],
            );
        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : "Falha ao listar as playlists.",
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        void load();
    }, [load]);

    /* =========================================================
       CRIA PLAYLIST
    ========================================================= */

    async function create(
        event: FormEvent<HTMLFormElement>,
    ) {
        event.preventDefault();

        if (!canCreate) {
            setError(
                "Você não possui permissão para criar playlists.",
            );

            return;
        }

        const playlistName =
            name.trim();

        if (
            !playlistName ||
            creating
        ) {
            return;
        }

        setCreating(true);
        setError("");

        try {
            const response =
                await fetch(
                    "/api/radio/playlists",
                    {
                        method: "POST",

                        headers: {
                            "Content-Type":
                                "application/json",
                        },

                        body:
                            JSON.stringify({
                                name:
                                    playlistName,
                            }),
                    },
                );

            const data =
                await response.json();

            if (!response.ok) {
                throw new Error(
                    data.error ||
                    "Falha ao criar a playlist.",
                );
            }

            setName("");

            await load();
        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : "Falha ao criar a playlist.",
            );
        } finally {
            setCreating(false);
        }
    }

    /* =========================================================
       ABRE MODAL DE EXCLUSÃO
    ========================================================= */

    function askRemove(
        playlistName: string,
    ) {
        if (!canDelete) {
            setError(
                "Você não possui permissão para excluir playlists.",
            );

            return;
        }

        setPlaylistToDelete(
            playlistName,
        );
    }

    function closeDeleteModal() {
        if (removing) {
            return;
        }

        setPlaylistToDelete(null);
    }

    /* =========================================================
       EXCLUI PLAYLIST
    ========================================================= */

    async function remove() {
        if (!canDelete) {
            setError(
                "Você não possui permissão para excluir playlists.",
            );

            return;
        }

        if (
            !playlistToDelete ||
            removing
        ) {
            return;
        }

        const playlistName =
            playlistToDelete;

        setRemoving(
            playlistName,
        );

        setError("");

        try {
            const response =
                await fetch(
                    `/api/radio/playlists/${encodeURIComponent(
                        playlistName,
                    )}`,
                    {
                        method:
                            "DELETE",
                    },
                );

            const data =
                await response.json();

            if (!response.ok) {
                throw new Error(
                    data.error ||
                    "Falha ao excluir a playlist.",
                );
            }

            setPlaylistToDelete(
                null,
            );

            await load();
        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : "Falha ao excluir a playlist.",
            );
        } finally {
            setRemoving(null);
        }
    }

    /* =========================================================
       TELA
    ========================================================= */

    return (
        <>
            {/* =====================================================
                PAINEL DE CONTROLE
            ===================================================== */}

            <section
                className={
                    styles.controlCard
                }
            >
                <div
                    className={
                        styles.controlHeader
                    }
                >
                    <div
                        className={
                            styles.controlTitleArea
                        }
                    >
                        <div
                            className={
                                styles.controlIcon
                            }
                        >
                            <FolderPlus
                                size={22}
                            />
                        </div>

                        <div>
                            <span
                                className={
                                    styles.eyebrow
                                }
                            >
                                GERENCIAMENTO
                            </span>

                            <h2
                                className={
                                    styles.controlTitle
                                }
                            >
                                Nova playlist
                            </h2>

                            <p
                                className={
                                    styles.controlDescription
                                }
                            >
                                {canCreate
                                    ? "Crie uma nova pasta de programação para organizar as músicas da rádio."
                                    : "Você possui acesso às playlists, mas não possui permissão para criar novas playlists."}
                            </p>
                        </div>
                    </div>

                    <div
                        className={
                            styles.totalBadge
                        }
                    >
                        <ListMusic
                            size={15}
                        />

                        <span>
                            {list.length}{" "}
                            {list.length ===
                                1
                                ? "playlist"
                                : "playlists"}
                        </span>
                    </div>
                </div>

                <form
                    className={
                        styles.toolbar
                    }
                    onSubmit={create}
                >
                    <div
                        className={
                            styles.inputWrapper
                        }
                    >
                        <Folder
                            size={18}
                        />

                        <input
                            type="text"
                            placeholder={
                                canCreate
                                    ? "Nome da nova playlist"
                                    : "Sem permissão para criar playlists"
                            }
                            value={name}
                            onChange={(
                                event,
                            ) =>
                                setName(
                                    event
                                        .target
                                        .value,
                                )
                            }
                            disabled={
                                creating ||
                                !canCreate
                            }
                            maxLength={
                                80
                            }
                        />
                    </div>

                    <button
                        type="submit"
                        className={
                            styles.createButton
                        }
                        disabled={
                            !canCreate ||
                            creating ||
                            !name.trim()
                        }
                        title={
                            canCreate
                                ? "Criar playlist"
                                : "Sem permissão para criar playlists"
                        }
                    >
                        {creating ? (
                            <RefreshCw
                                size={
                                    18
                                }
                                className={
                                    styles.spin
                                }
                            />
                        ) : (
                            <FolderPlus
                                size={
                                    18
                                }
                            />
                        )}

                        {creating
                            ? "Criando..."
                            : "Criar playlist"}
                    </button>

                    <button
                        type="button"
                        className={
                            styles.refreshButton
                        }
                        onClick={() =>
                            void load()
                        }
                        disabled={
                            loading ||
                            creating
                        }
                    >
                        <RefreshCw
                            size={18}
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
                </form>
            </section>

            {/* =====================================================
                ERRO
            ===================================================== */}

            {error && (
                <div
                    className={
                        styles.errorBox
                    }
                >
                    {error}
                </div>
            )}

            {/* =====================================================
                LISTAGEM
            ===================================================== */}

            <section
                className={
                    styles.listSection
                }
            >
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
                            <ListMusic
                                size={18}
                            />
                        </div>

                        <div>
                            <h2
                                className={
                                    styles.sectionTitle
                                }
                            >
                                Playlists cadastradas
                            </h2>

                            <p
                                className={
                                    styles.sectionDescription
                                }
                            >
                                Pastas atualmente disponíveis na programação da rádio.
                            </p>
                        </div>
                    </div>

                    {!loading &&
                        list.length >
                        0 && (
                            <span
                                className={
                                    styles.sectionCount
                                }
                            >
                                {
                                    list.length
                                }
                            </span>
                        )}
                </div>

                {loading ? (
                    <div
                        className={
                            styles.emptyState
                        }
                    >
                        <RefreshCw
                            size={22}
                            className={
                                styles.spin
                            }
                        />

                        <strong>
                            Carregando playlists...
                        </strong>

                        <span>
                            Aguarde enquanto consultamos a rádio.
                        </span>
                    </div>
                ) : list.length ===
                    0 ? (
                    <div
                        className={
                            styles.emptyState
                        }
                    >
                        <FolderPlus
                            size={28}
                        />

                        <strong>
                            Nenhuma playlist encontrada
                        </strong>

                        <span>
                            {canCreate
                                ? "Crie sua primeira playlist utilizando o campo acima."
                                : "Nenhuma playlist está disponível no momento."}
                        </span>
                    </div>
                ) : (
                    <div
                        className={
                            styles.grid
                        }
                    >
                        {list.map(
                            (
                                playlist,
                            ) => (
                                <article
                                    key={
                                        playlist.name
                                    }
                                    className={
                                        styles.playlistCard
                                    }
                                >
                                    <div
                                        className={
                                            styles.playlistTop
                                        }
                                    >
                                        <div
                                            className={
                                                styles.folderIcon
                                            }
                                        >
                                            <Folder
                                                size={
                                                    22
                                                }
                                            />
                                        </div>

                                        <button
                                            type="button"
                                            className={
                                                styles.deleteButton
                                            }
                                            title={
                                                canDelete
                                                    ? `Excluir ${playlist.name}`
                                                    : "Sem permissão para excluir playlists"
                                            }
                                            aria-label={
                                                canDelete
                                                    ? `Excluir playlist ${playlist.name}`
                                                    : `Sem permissão para excluir playlist ${playlist.name}`
                                            }
                                            disabled={
                                                !canDelete ||
                                                removing ===
                                                playlist.name
                                            }
                                            onClick={() =>
                                                askRemove(
                                                    playlist.name,
                                                )
                                            }
                                        >
                                            {removing ===
                                                playlist.name ? (
                                                <RefreshCw
                                                    size={
                                                        17
                                                    }
                                                    className={
                                                        styles.spin
                                                    }
                                                />
                                            ) : (
                                                <Trash2
                                                    size={
                                                        17
                                                    }
                                                />
                                            )}
                                        </button>
                                    </div>

                                    <div
                                        className={
                                            styles.playlistContent
                                        }
                                    >
                                        <span
                                            className={
                                                styles.playlistLabel
                                            }
                                        >
                                            PLAYLIST
                                        </span>

                                        <h3>
                                            {
                                                playlist.name
                                            }
                                        </h3>
                                    </div>

                                    <div
                                        className={
                                            styles.playlistFooter
                                        }
                                    >
                                        <CalendarClock
                                            size={
                                                14
                                            }
                                        />

                                        <span>
                                            {playlist.modifiedAt
                                                ? new Date(
                                                    playlist.modifiedAt,
                                                ).toLocaleString(
                                                    "pt-BR",
                                                )
                                                : "Pasta da rádio"}
                                        </span>
                                    </div>
                                </article>
                            ),
                        )}
                    </div>
                )}
            </section>

            {/* =====================================================
                MODAL DE EXCLUSÃO
            ===================================================== */}

            {canDelete &&
                playlistToDelete && (
                    <div
                        className={
                            styles.modalOverlay
                        }
                        onMouseDown={
                            closeDeleteModal
                        }
                    >
                        <div
                            className={
                                styles.modal
                            }
                            role="dialog"
                            aria-modal="true"
                            aria-labelledby="delete-playlist-title"
                            onMouseDown={(
                                event,
                            ) =>
                                event.stopPropagation()
                            }
                        >
                            <button
                                type="button"
                                className={
                                    styles.modalClose
                                }
                                onClick={
                                    closeDeleteModal
                                }
                                disabled={Boolean(
                                    removing,
                                )}
                                aria-label="Fechar"
                            >
                                <X
                                    size={
                                        18
                                    }
                                />
                            </button>

                            <div
                                className={
                                    styles.modalIcon
                                }
                            >
                                <Trash2
                                    size={
                                        25
                                    }
                                />
                            </div>

                            <span
                                className={
                                    styles.modalBadge
                                }
                            >
                                EXCLUSÃO DE PLAYLIST
                            </span>

                            <h2
                                id="delete-playlist-title"
                                className={
                                    styles.modalTitle
                                }
                            >
                                Excluir playlist?
                            </h2>

                            <p
                                className={
                                    styles.modalText
                                }
                            >
                                Você está prestes a excluir a playlist{" "}
                                <strong>
                                    {
                                        playlistToDelete
                                    }
                                </strong>
                                .
                            </p>

                            <div
                                className={
                                    styles.modalWarning
                                }
                            >
                                <AlertTriangle
                                    size={
                                        19
                                    }
                                />

                                <div>
                                    <strong>
                                        Atenção
                                    </strong>

                                    <span>
                                        Todos os arquivos existentes dentro desta playlist também poderão ser excluídos.
                                        Esta ação não deve ser feita por engano.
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
                                    onClick={
                                        closeDeleteModal
                                    }
                                    disabled={Boolean(
                                        removing,
                                    )}
                                >
                                    Cancelar
                                </button>

                                <button
                                    type="button"
                                    className={
                                        styles.confirmDeleteButton
                                    }
                                    onClick={() =>
                                        void remove()
                                    }
                                    disabled={Boolean(
                                        removing,
                                    )}
                                >
                                    {removing ? (
                                        <>
                                            <RefreshCw
                                                size={
                                                    17
                                                }
                                                className={
                                                    styles.spin
                                                }
                                            />

                                            Excluindo...
                                        </>
                                    ) : (
                                        <>
                                            <Trash2
                                                size={
                                                    17
                                                }
                                            />

                                            Excluir playlist
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>
                )}
        </>
    );
}