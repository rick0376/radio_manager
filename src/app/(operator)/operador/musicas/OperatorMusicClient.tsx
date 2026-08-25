// src/app/(operator)/operador/musicas/OperatorMusicClient.tsx

"use client";

import {
    AlertTriangle,
    CheckCircle2,
    FileAudio,
    FolderOpen,
    HardDrive,
    Music2,
    RefreshCw,
    Trash2,
    UploadCloud,
    X,
    XCircle,
} from "lucide-react";

import { useCallback, useEffect, useState } from "react";

import styles from "./styles.module.scss";

type Playlist = {
    name: string;
};

type Track = {
    name: string;
    size: number;
    modifiedAt: string | null;
};

type OperatorMusicClientProps = {
    canUpload: boolean;
    canDeleteTracks: boolean;
};

function formatFileSize(size: number) {
    if (!Number.isFinite(size) || size <= 0) {
        return "0 MB";
    }

    return `${(size / 1024 / 1024).toFixed(2)} MB`;
}

export default function OperatorMusicClient({
    canUpload,
    canDeleteTracks,
}: OperatorMusicClientProps) {
    const [playlists, setPlaylists] = useState<Playlist[]>([]);
    const [playlist, setPlaylist] = useState("");
    const [tracks, setTracks] = useState<Track[]>([]);

    const [loadingPlaylists, setLoadingPlaylists] = useState(true);
    const [loadingTracks, setLoadingTracks] = useState(false);
    const [uploading, setUploading] = useState(false);

    const [trackToDelete, setTrackToDelete] = useState<string | null>(null);

    const [deletingTrack, setDeletingTrack] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    /* =========================================================
       CARREGA PLAYLISTS
    ========================================================= */

    const loadPlaylists = useCallback(async () => {
        setLoadingPlaylists(true);
        setError("");

        try {
            const response = await fetch("/api/radio/playlists", {
                method: "GET",
                cache: "no-store",
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.error || "Não foi possível carregar as playlists.",
                );
            }

            const items: Playlist[] = Array.isArray(data.playlists)
                ? data.playlists
                : [];

            setPlaylists(items);

            setPlaylist((current) => {
                if (
                    current &&
                    items.some((item) => item.name === current)
                ) {
                    return current;
                }

                return items[0]?.name || "";
            });
        } catch (requestError) {
            setError(
                requestError instanceof Error
                    ? requestError.message
                    : "Não foi possível carregar as playlists.",
            );
        } finally {
            setLoadingPlaylists(false);
        }
    }, []);

    /* =========================================================
       CARREGA MÚSICAS
    ========================================================= */

    const loadTracks = useCallback(async () => {
        if (!playlist) {
            setTracks([]);
            return;
        }

        setLoadingTracks(true);
        setError("");

        try {
            const response = await fetch(
                `/api/radio/tracks?playlist=${encodeURIComponent(playlist)}`,
                {
                    method: "GET",
                    cache: "no-store",
                },
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.error || "Não foi possível carregar as músicas.",
                );
            }

            setTracks(Array.isArray(data.tracks) ? data.tracks : []);
        } catch (requestError) {
            setError(
                requestError instanceof Error
                    ? requestError.message
                    : "Não foi possível carregar as músicas.",
            );
        } finally {
            setLoadingTracks(false);
        }
    }, [playlist]);

    useEffect(() => {
        void loadPlaylists();
    }, [loadPlaylists]);

    useEffect(() => {
        void loadTracks();
    }, [loadTracks]);

    /* =========================================================
       ENVIA MÚSICAS
    ========================================================= */

    async function uploadFiles(files: FileList | null) {
        if (!canUpload || !files?.length || !playlist || uploading) {
            return;
        }

        setUploading(true);
        setError("");
        setSuccess("");

        try {
            const ticketResponse = await fetch("/api/radio/upload-ticket", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    playlist,
                }),
            });

            const ticketData = await ticketResponse.json();

            if (!ticketResponse.ok) {
                throw new Error(
                    ticketData.error || "Não foi possível preparar o envio.",
                );
            }

            const form = new FormData();

            Array.from(files).forEach((file) => {
                form.append("file", file);
            });

            const uploadResponse = await fetch(ticketData.uploadUrl, {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${ticketData.ticket}`,
                },
                body: form,
            });

            const uploadData = await uploadResponse.json();

            if (!uploadResponse.ok) {
                throw new Error(
                    uploadData.error || "Não foi possível enviar as músicas.",
                );
            }

            setSuccess(
                files.length === 1
                    ? "Música enviada com sucesso!"
                    : `${files.length} músicas enviadas com sucesso!`,
            );

            await loadTracks();
        } catch (requestError) {
            setError(
                requestError instanceof Error
                    ? requestError.message
                    : "Não foi possível enviar as músicas.",
            );
        } finally {
            setUploading(false);
        }
    }

    /* =========================================================
       EXCLUI MÚSICA
    ========================================================= */

    function askDeleteTrack(trackName: string) {
        if (!canDeleteTracks) {
            return;
        }

        setTrackToDelete(trackName);
        setError("");
        setSuccess("");
    }

    function closeTrackDeleteModal() {
        if (deletingTrack) {
            return;
        }

        setTrackToDelete(null);
    }

    async function confirmDeleteTrack() {
        if (
            !canDeleteTracks ||
            !trackToDelete ||
            !playlist ||
            deletingTrack
        ) {
            return;
        }

        setDeletingTrack(true);
        setError("");
        setSuccess("");

        try {
            const response = await fetch(
                `/api/radio/tracks/${encodeURIComponent(
                    playlist,
                )}/${encodeURIComponent(trackToDelete)}`,
                {
                    method: "DELETE",
                },
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.error || "Não foi possível excluir a música.",
                );
            }

            setTrackToDelete(null);
            setSuccess("Música excluída com sucesso!");

            await loadTracks();
        } catch (requestError) {
            setError(
                requestError instanceof Error
                    ? requestError.message
                    : "Não foi possível excluir a música.",
            );
        } finally {
            setDeletingTrack(false);
        }
    }

    /* =========================================================
       TELA
    ========================================================= */

    return (
        <div className={styles.page}>
            <header className={styles.header}>
                <div className={styles.headerIcon}>
                    <Music2 size={28} />
                </div>

                <div>
                    <span className={styles.eyebrow}>MÚSICAS</span>

                    <h1>Músicas da rádio</h1>

                    <p>
                        Escolha uma playlist para ver ou enviar músicas.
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

            <section className={styles.controlCard}>
                <div className={styles.step}>
                    <span>1</span>

                    <div>
                        <strong>Escolha a playlist</strong>

                        <small>
                            Onde estão ou serão colocadas as músicas.
                        </small>
                    </div>
                </div>

                <div className={styles.controls}>
                    <div className={styles.selectWrapper}>
                        <FolderOpen size={20} />

                        <select
                            value={playlist}
                            disabled={
                                loadingPlaylists ||
                                uploading
                            }
                            onChange={(event) => {
                                setPlaylist(event.target.value);
                                setError("");
                                setSuccess("");
                            }}
                        >
                            <option value="">
                                {loadingPlaylists
                                    ? "Carregando playlists..."
                                    : "Escolha uma playlist"}
                            </option>

                            {playlists.map((item) => (
                                <option
                                    key={item.name}
                                    value={item.name}
                                >
                                    {item.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <button
                        type="button"
                        className={styles.refreshButton}
                        disabled={
                            !playlist ||
                            loadingTracks ||
                            uploading
                        }
                        onClick={() => void loadTracks()}
                    >
                        <RefreshCw
                            size={19}
                            className={
                                loadingTracks
                                    ? styles.spin
                                    : undefined
                            }
                        />

                        Atualizar
                    </button>

                </div>
            </section>

            {canUpload && (
                <section className={styles.uploadCard}>
                    <div className={styles.step}>
                        <span>2</span>

                        <div>
                            <strong>Enviar novas músicas</strong>

                            <small>
                                Você pode selecionar uma ou várias músicas MP3.
                            </small>
                        </div>
                    </div>

                    <label
                        className={`${styles.uploadButton} ${!playlist || uploading
                            ? styles.disabled
                            : ""
                            }`}
                    >
                        {uploading ? (
                            <RefreshCw
                                size={24}
                                className={styles.spin}
                            />
                        ) : (
                            <UploadCloud size={26} />
                        )}

                        <div>
                            <strong>
                                {uploading
                                    ? "Enviando músicas..."
                                    : "Escolher músicas MP3"}
                            </strong>

                            <span>
                                Clique aqui para selecionar os arquivos
                            </span>
                        </div>

                        <input
                            type="file"
                            accept="audio/mpeg,.mp3"
                            multiple
                            disabled={!playlist || uploading}
                            onChange={(event) => {
                                const selectedFiles =
                                    event.target.files;

                                if (selectedFiles) {
                                    void uploadFiles(selectedFiles);
                                }
                            }}
                        />
                    </label>
                </section>
            )}

            <section className={styles.musicCard}>
                <div className={styles.listHeader}>
                    <div className={styles.step}>
                        <span>{canUpload ? "3" : "2"}</span>

                        <div>
                            <strong>Músicas da playlist</strong>

                            <small>
                                {playlist
                                    ? playlist
                                    : "Escolha uma playlist acima."}
                            </small>
                        </div>
                    </div>

                    {playlist && (
                        <strong className={styles.total}>
                            {tracks.length}{" "}
                            {tracks.length === 1
                                ? "música"
                                : "músicas"}
                        </strong>
                    )}
                </div>

                {!playlist ? (
                    <div className={styles.empty}>
                        <FolderOpen size={35} />

                        <strong>Escolha uma playlist</strong>

                        <span>
                            As músicas aparecerão aqui.
                        </span>
                    </div>
                ) : loadingTracks ? (
                    <div className={styles.empty}>
                        <RefreshCw
                            size={30}
                            className={styles.spin}
                        />

                        <strong>
                            Carregando músicas...
                        </strong>
                    </div>
                ) : tracks.length === 0 ? (
                    <div className={styles.empty}>
                        <FileAudio size={35} />

                        <strong>
                            Nenhuma música nesta playlist
                        </strong>

                        {canUpload && (
                            <span>
                                Use o botão acima para enviar músicas.
                            </span>
                        )}
                    </div>
                ) : (
                    <div className={styles.musicList}>
                        {tracks.map((track, index) => (
                            <div
                                key={track.name}
                                className={styles.musicItem}
                            >
                                <div className={styles.number}>
                                    {index + 1}
                                </div>

                                <FileAudio size={21} />

                                <div className={styles.musicInfo}>
                                    <strong>
                                        {track.name}
                                    </strong>

                                    <span>
                                        <HardDrive size={13} />
                                        {formatFileSize(
                                            track.size,
                                        )}
                                    </span>
                                </div>

                                {canDeleteTracks && (
                                    <button
                                        type="button"
                                        className={
                                            styles.deleteTrackButton
                                        }
                                        title="Excluir música"
                                        aria-label={`Excluir ${track.name}`}
                                        disabled={
                                            deletingTrack ||
                                            uploading
                                        }
                                        onClick={() =>
                                            askDeleteTrack(
                                                track.name,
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
                MODAL EXCLUIR MÚSICA
            ===================================================== */}

            {trackToDelete && (
                <div
                    className={styles.modalOverlay}
                    onMouseDown={closeTrackDeleteModal}
                >
                    <div
                        className={styles.modal}
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="delete-track-title"
                        onMouseDown={(event) =>
                            event.stopPropagation()
                        }
                    >
                        <button
                            type="button"
                            className={styles.modalClose}
                            onClick={closeTrackDeleteModal}
                            disabled={deletingTrack}
                            aria-label="Fechar"
                        >
                            <X size={18} />
                        </button>

                        <div className={styles.modalIcon}>
                            <Trash2 size={25} />
                        </div>

                        <span className={styles.modalBadge}>
                            EXCLUSÃO DE ARQUIVO
                        </span>

                        <h2
                            id="delete-track-title"
                            className={styles.modalTitle}
                        >
                            Excluir música?
                        </h2>

                        <p className={styles.modalText}>
                            Você está prestes a excluir
                            permanentemente:
                        </p>

                        <div className={styles.itemToDelete}>
                            <FileAudio size={18} />

                            <strong>
                                {trackToDelete}
                            </strong>
                        </div>

                        <div className={styles.modalWarning}>
                            <AlertTriangle size={19} />

                            <div>
                                <strong>Atenção</strong>

                                <span>
                                    A música será removida da
                                    playlist <b>{playlist}</b>.
                                    Esta ação não poderá ser
                                    desfeita.
                                </span>
                            </div>
                        </div>

                        <div className={styles.modalActions}>
                            <button
                                type="button"
                                className={styles.cancelButton}
                                disabled={deletingTrack}
                                onClick={closeTrackDeleteModal}
                            >
                                Cancelar
                            </button>

                            <button
                                type="button"
                                className={
                                    styles.confirmDeleteButton
                                }
                                disabled={deletingTrack}
                                onClick={() =>
                                    void confirmDeleteTrack()
                                }
                            >
                                {deletingTrack ? (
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
                                        Excluir música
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