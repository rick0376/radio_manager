// src/app/(operator)/operador/playlists/OperatorPlaylistsClient.tsx

"use client";

import {
    AlertTriangle,
    CheckCircle2,
    FolderOpen,
    ListMusic,
    Plus,
    RefreshCw,
    Trash2,
    X,
    XCircle,
} from "lucide-react";

import {
    type FormEvent,
    useCallback,
    useEffect,
    useState,
} from "react";

import styles from "./styles.module.scss";

type Playlist = {
    name: string;
};

type OperatorPlaylistsClientProps = {
    canCreate: boolean;
    canDelete: boolean;
};

export default function OperatorPlaylistsClient({
    canCreate,
    canDelete,
}: OperatorPlaylistsClientProps) {
    const [playlists, setPlaylists] = useState<Playlist[]>([]);
    const [name, setName] = useState("");

    const [loading, setLoading] = useState(true);
    const [creating, setCreating] = useState(false);
    const [deleting, setDeleting] = useState(false);

    const [playlistToDelete, setPlaylistToDelete] =
        useState<string | null>(null);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    /* =========================================================
       CARREGA PLAYLISTS
    ========================================================= */

    const loadPlaylists = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const response = await fetch("/api/radio/playlists", {
                method: "GET",
                cache: "no-store",
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.error ||
                    "Não foi possível carregar as playlists.",
                );
            }

            setPlaylists(
                Array.isArray(data.playlists)
                    ? data.playlists
                    : [],
            );
        } catch (requestError) {
            setError(
                requestError instanceof Error
                    ? requestError.message
                    : "Não foi possível carregar as playlists.",
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        void loadPlaylists();
    }, [loadPlaylists]);

    /* =========================================================
       CRIA PLAYLIST
    ========================================================= */

    async function createPlaylist(
        event: FormEvent<HTMLFormElement>,
    ) {
        event.preventDefault();

        if (!canCreate || !name.trim() || creating) {
            return;
        }

        setCreating(true);
        setError("");
        setSuccess("");

        try {
            const response = await fetch("/api/radio/playlists", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    name: name.trim(),
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.error ||
                    "Não foi possível criar a playlist.",
                );
            }

            setName("");
            setSuccess("Playlist criada com sucesso!");

            await loadPlaylists();
        } catch (requestError) {
            setError(
                requestError instanceof Error
                    ? requestError.message
                    : "Não foi possível criar a playlist.",
            );
        } finally {
            setCreating(false);
        }
    }

    /* =========================================================
       EXCLUI PLAYLIST
    ========================================================= */

    function askDeletePlaylist(playlistName: string) {
        if (!canDelete) {
            return;
        }

        setPlaylistToDelete(playlistName);
        setError("");
        setSuccess("");
    }

    function closeDeleteModal() {
        if (deleting) {
            return;
        }

        setPlaylistToDelete(null);
    }

    async function confirmDeletePlaylist() {
        if (
            !canDelete ||
            !playlistToDelete ||
            deleting
        ) {
            return;
        }

        setDeleting(true);
        setError("");
        setSuccess("");

        try {
            const response = await fetch(
                `/api/radio/playlists/${encodeURIComponent(
                    playlistToDelete,
                )}`,
                {
                    method: "DELETE",
                },
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.error ||
                    "Não foi possível excluir a playlist.",
                );
            }

            setPlaylistToDelete(null);
            setSuccess("Playlist excluída com sucesso!");

            await loadPlaylists();
        } catch (requestError) {
            setError(
                requestError instanceof Error
                    ? requestError.message
                    : "Não foi possível excluir a playlist.",
            );
        } finally {
            setDeleting(false);
        }
    }

    return (
        <div className={styles.page}>
            <header className={styles.header}>
                <div className={styles.headerIcon}>
                    <ListMusic size={28} />
                </div>

                <div>
                    <span className={styles.eyebrow}>
                        PLAYLISTS
                    </span>

                    <h1>Gerenciar playlists</h1>

                    <p>
                        Crie e organize as playlists da rádio.
                    </p>
                </div>
            </header>

            {error && (
                <div className={styles.error}>
                    <XCircle size={20} />
                    {error}
                </div>
            )}

            {success && (
                <div className={styles.success}>
                    <CheckCircle2 size={20} />
                    {success}
                </div>
            )}

            {canCreate && (
                <section className={styles.createCard}>
                    <div className={styles.sectionTitle}>
                        <div className={styles.sectionIcon}>
                            <Plus size={20} />
                        </div>

                        <div>
                            <strong>
                                Criar nova playlist
                            </strong>

                            <span>
                                Informe o nome da nova playlist.
                            </span>
                        </div>
                    </div>

                    <form
                        className={styles.createForm}
                        onSubmit={createPlaylist}
                    >
                        <input
                            type="text"
                            value={name}
                            maxLength={100}
                            placeholder="Nome da playlist"
                            disabled={creating}
                            onChange={(event) =>
                                setName(event.target.value)
                            }
                        />

                        <button
                            type="submit"
                            disabled={
                                creating ||
                                !name.trim()
                            }
                        >
                            {creating ? (
                                <RefreshCw
                                    size={18}
                                    className={styles.spin}
                                />
                            ) : (
                                <Plus size={18} />
                            )}

                            {creating
                                ? "Criando..."
                                : "Criar playlist"}
                        </button>
                    </form>
                </section>
            )}

            <section className={styles.listCard}>
                <div className={styles.listHeader}>
                    <div className={styles.sectionTitle}>
                        <div className={styles.sectionIcon}>
                            <FolderOpen size={20} />
                        </div>

                        <div>
                            <strong>
                                Playlists cadastradas
                            </strong>

                            <span>
                                Gerencie as listas disponíveis na rádio.
                            </span>
                        </div>
                    </div>

                    <button
                        type="button"
                        className={styles.refreshButton}
                        disabled={loading}
                        onClick={() =>
                            void loadPlaylists()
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

                        Atualizar
                    </button>
                </div>

                {loading ? (
                    <div className={styles.empty}>
                        <RefreshCw
                            size={30}
                            className={styles.spin}
                        />

                        <strong>
                            Carregando playlists...
                        </strong>
                    </div>
                ) : playlists.length === 0 ? (
                    <div className={styles.empty}>
                        <FolderOpen size={36} />

                        <strong>
                            Nenhuma playlist encontrada
                        </strong>

                        <span>
                            Crie uma playlist para começar.
                        </span>
                    </div>
                ) : (
                    <div className={styles.playlistList}>
                        {playlists.map((item, index) => (
                            <div
                                key={item.name}
                                className={styles.playlistItem}
                            >
                                <div className={styles.number}>
                                    {index + 1}
                                </div>

                                <div className={styles.folderIcon}>
                                    <FolderOpen size={22} />
                                </div>

                                <div className={styles.playlistInfo}>
                                    <strong>
                                        {item.name}
                                    </strong>

                                    <span>
                                        Playlist da rádio
                                    </span>
                                </div>

                                {canDelete && (
                                    <button
                                        type="button"
                                        className={
                                            styles.deleteButton
                                        }
                                        title="Excluir playlist"
                                        aria-label={`Excluir ${item.name}`}
                                        onClick={() =>
                                            askDeletePlaylist(
                                                item.name,
                                            )
                                        }
                                    >
                                        <Trash2 size={18} />
                                    </button>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </section>

            {/* =====================================================
                MODAL EXCLUIR PLAYLIST
            ===================================================== */}

            {playlistToDelete && (
                <div
                    className={styles.modalOverlay}
                    onMouseDown={closeDeleteModal}
                >
                    <div
                        className={styles.modal}
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="delete-playlist-title"
                        onMouseDown={(event) =>
                            event.stopPropagation()
                        }
                    >
                        <button
                            type="button"
                            className={styles.modalClose}
                            disabled={deleting}
                            onClick={closeDeleteModal}
                            aria-label="Fechar"
                        >
                            <X size={18} />
                        </button>

                        <div className={styles.modalIcon}>
                            <Trash2 size={25} />
                        </div>

                        <span className={styles.modalBadge}>
                            EXCLUSÃO DE PLAYLIST
                        </span>

                        <h2
                            id="delete-playlist-title"
                            className={styles.modalTitle}
                        >
                            Excluir playlist?
                        </h2>

                        <p className={styles.modalText}>
                            Você está prestes a excluir:
                        </p>

                        <div className={styles.itemToDelete}>
                            <FolderOpen size={18} />

                            <strong>
                                {playlistToDelete}
                            </strong>
                        </div>

                        <div className={styles.modalWarning}>
                            <AlertTriangle size={19} />

                            <div>
                                <strong>Atenção</strong>

                                <span>
                                    Esta ação é permanente.
                                    Confira o nome da playlist
                                    antes de continuar.
                                </span>
                            </div>
                        </div>

                        <div className={styles.modalActions}>
                            <button
                                type="button"
                                className={
                                    styles.cancelButton
                                }
                                disabled={deleting}
                                onClick={closeDeleteModal}
                            >
                                Cancelar
                            </button>

                            <button
                                type="button"
                                className={
                                    styles.confirmDeleteButton
                                }
                                disabled={deleting}
                                onClick={() =>
                                    void confirmDeletePlaylist()
                                }
                            >
                                {deleting ? (
                                    <>
                                        <RefreshCw
                                            size={17}
                                            className={
                                                styles.spin
                                            }
                                        />
                                        Excluindo...
                                    </>
                                ) : (
                                    <>
                                        <Trash2 size={17} />
                                        Excluir playlist
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}