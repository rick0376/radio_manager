// src/app/(manager)/biblioteca/LibraryClient.tsx

"use client";

import {
  AlertTriangle,
  CalendarClock,
  FileAudio,
  FolderOpen,
  HardDrive,
  Library,
  RefreshCw,
  Trash2,
  UploadCloud,
  X,
} from "lucide-react";

import {
  useCallback,
  useEffect,
  useState,
} from "react";

import styles from "./styles.module.scss";

type Playlist = {
  name: string;
};

type Track = {
  name: string;
  size: number;
  modifiedAt: string | null;
};

type LibraryClientProps = {
  canUpload: boolean;
  canDelete: boolean;
};

function formatFileSize(size: number) {
  if (!Number.isFinite(size) || size <= 0) {
    return "0 MB";
  }

  const megabytes =
    size / 1024 / 1024;

  return `${megabytes.toFixed(2)} MB`;
}

function formatDate(
  value: string | null,
) {
  if (!value) {
    return "Data não informada";
  }

  return new Date(value).toLocaleString(
    "pt-BR",
  );
}

export function LibraryClient({
  canUpload,
  canDelete,
}: LibraryClientProps) {
  const [playlists, setPlaylists] =
    useState<Playlist[]>([]);

  const [playlist, setPlaylist] =
    useState("");

  const [tracks, setTracks] =
    useState<Track[]>([]);

  const [
    pendingDelete,
    setPendingDelete,
  ] =
    useState<string | null>(
      null,
    );

  const [deleting, setDeleting] =
    useState(false);

  const [loading, setLoading] =
    useState(false);

  const [loadingPlaylists, setLoadingPlaylists] =
    useState(true);

  const [uploading, setUploading] =
    useState(false);

  const [error, setError] =
    useState("");

  const [message, setMessage] =
    useState("");

  /* =========================================================
     CARREGA PLAYLISTS
  ========================================================= */

  const loadPlaylists =
    useCallback(async () => {
      setLoadingPlaylists(true);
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
            "Falha ao carregar playlists.",
          );
        }

        const items: Playlist[] =
          Array.isArray(
            data.playlists,
          )
            ? data.playlists
            : [];

        setPlaylists(items);

        setPlaylist(
          (current) => {
            if (
              current &&
              items.some(
                (item) =>
                  item.name ===
                  current,
              )
            ) {
              return current;
            }

            return (
              items[0]?.name ||
              ""
            );
          },
        );
      } catch (error) {
        setError(
          error instanceof Error
            ? error.message
            : "Falha ao carregar playlists.",
        );
      } finally {
        setLoadingPlaylists(
          false,
        );
      }
    }, []);

  /* =========================================================
     CARREGA MÚSICAS
  ========================================================= */

  const loadTracks =
    useCallback(async () => {
      if (!playlist) {
        setTracks([]);
        return;
      }

      setLoading(true);
      setError("");

      try {
        const response =
          await fetch(
            `/api/radio/tracks?playlist=${encodeURIComponent(
              playlist,
            )}`,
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
            "Falha ao carregar músicas.",
          );
        }

        setTracks(
          Array.isArray(
            data.tracks,
          )
            ? data.tracks
            : [],
        );
      } catch (error) {
        setError(
          error instanceof Error
            ? error.message
            : "Falha ao carregar músicas.",
        );
      } finally {
        setLoading(false);
      }
    }, [playlist]);

  useEffect(() => {
    void loadPlaylists();
  }, [loadPlaylists]);

  useEffect(() => {
    void loadTracks();
  }, [loadTracks]);

  /* =========================================================
     UPLOAD
  ========================================================= */

  async function upload(
    files: FileList | null,
  ) {
    if (
      !files?.length ||
      !playlist ||
      uploading
    ) {
      return;
    }

    setUploading(true);
    setError("");
    setMessage("");

    try {
      const ticketResponse =
        await fetch(
          "/api/radio/upload-ticket",
          {
            method: "POST",

            headers: {
              "Content-Type":
                "application/json",
            },

            body:
              JSON.stringify({
                playlist,
              }),
          },
        );

      const ticketData =
        await ticketResponse.json();

      if (!ticketResponse.ok) {
        throw new Error(
          ticketData.error ||
          "Falha ao preparar upload.",
        );
      }

      const form =
        new FormData();

      Array.from(files).forEach(
        (file) => {
          form.append(
            "file",
            file,
          );
        },
      );

      const uploadResponse =
        await fetch(
          ticketData.uploadUrl,
          {
            method: "POST",

            headers: {
              Authorization:
                `Bearer ${ticketData.ticket}`,
            },

            body: form,
          },
        );

      const uploadData =
        await uploadResponse.json();

      if (!uploadResponse.ok) {
        throw new Error(
          uploadData.error ||
          "Falha no upload.",
        );
      }

      setMessage(
        files.length === 1
          ? "Arquivo enviado com sucesso."
          : `${files.length} arquivos enviados com sucesso.`,
      );

      await loadTracks();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Falha no upload.",
      );
    } finally {
      setUploading(false);
    }
  }

  /* =========================================================
     ABRE MODAL
  ========================================================= */

  function askDelete(
    trackName: string,
  ) {
    setPendingDelete(
      trackName,
    );

    setError("");
    setMessage("");
  }

  function closeDeleteModal() {
    if (deleting) {
      return;
    }

    setPendingDelete(
      null,
    );
  }

  /* =========================================================
     EXCLUI MÚSICA
  ========================================================= */

  async function confirmDelete() {
    if (
      !pendingDelete ||
      deleting
    ) {
      return;
    }

    setDeleting(true);
    setError("");
    setMessage("");

    try {
      const response =
        await fetch(
          `/api/radio/tracks/${encodeURIComponent(
            playlist,
          )}/${encodeURIComponent(
            pendingDelete,
          )}`,
          {
            method: "DELETE",
          },
        );

      const data =
        await response.json();

      if (!response.ok) {
        throw new Error(
          data.error ||
          "Falha ao excluir a música.",
        );
      }

      setPendingDelete(
        null,
      );

      setMessage(
        "Música excluída com sucesso.",
      );

      await loadTracks();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Falha ao excluir a música.",
      );
    } finally {
      setDeleting(false);
    }
  }

  const totalSize =
    tracks.reduce(
      (total, track) =>
        total + track.size,
      0,
    );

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
              <FolderOpen
                size={22}
              />
            </div>

            <div>
              <span
                className={
                  styles.eyebrow
                }
              >
                BIBLIOTECA
              </span>

              <h2
                className={
                  styles.controlTitle
                }
              >
                Arquivos da rádio
              </h2>

              <p
                className={
                  styles.controlDescription
                }
              >
                Selecione uma playlist para visualizar
                e gerenciar os arquivos MP3.
              </p>
            </div>
          </div>

          <div
            className={
              styles.totalBadge
            }
          >
            <Library
              size={15}
            />

            <span>
              {tracks.length}{" "}
              {tracks.length === 1
                ? "arquivo"
                : "arquivos"}
            </span>
          </div>
        </div>

        <div
          className={
            styles.toolbar
          }
        >
          <div
            className={
              styles.selectWrapper
            }
          >
            <FolderOpen
              size={18}
            />

            <select
              value={playlist}
              disabled={
                loadingPlaylists
              }
              onChange={(
                event,
              ) => {
                setPlaylist(
                  event.target.value,
                );

                setMessage("");
                setError("");
              }}
            >
              <option value="">
                {loadingPlaylists
                  ? "Carregando playlists..."
                  : "Selecione uma playlist"}
              </option>

              {playlists.map(
                (item) => (
                  <option
                    key={
                      item.name
                    }
                    value={
                      item.name
                    }
                  >
                    {item.name}
                  </option>
                ),
              )}
            </select>
          </div>

          {canUpload && (
            <label
              className={`${styles.uploadButton} ${!playlist ||
                  uploading
                  ? styles.uploadDisabled
                  : ""
                }`}
            >
              {uploading ? (
                <RefreshCw
                  size={18}
                  className={
                    styles.spin
                  }
                />
              ) : (
                <UploadCloud
                  size={18}
                />
              )}

              <span>
                {uploading
                  ? "Enviando..."
                  : "Enviar MP3"}
              </span>

              <input
                type="file"
                accept="audio/mpeg,.mp3"
                multiple
                disabled={
                  !playlist ||
                  uploading
                }
                onChange={(
                  event,
                ) => {
                  const files =
                    event.target
                      .files;

                  void upload(
                    files,
                  );

                  event.target.value =
                    "";
                }}
              />
            </label>
          )}

          <button
            type="button"
            className={
              styles.refreshButton
            }
            disabled={
              loading ||
              !playlist ||
              uploading
            }
            onClick={() =>
              void loadTracks()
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

            <span>
              {loading
                ? "Atualizando..."
                : "Atualizar"}
            </span>
          </button>
        </div>
      </section>

      {/* =====================================================
          MENSAGENS
      ===================================================== */}

      {error && (
        <div
          className={
            styles.errorBox
          }
        >
          <AlertTriangle
            size={18}
          />

          <span>
            {error}
          </span>
        </div>
      )}

      {message && (
        <div
          className={
            styles.successBox
          }
        >
          <FileAudio
            size={18}
          />

          <span>
            {message}
          </span>
        </div>
      )}

      {/* =====================================================
          CABEÇALHO DA LISTA
      ===================================================== */}

      <section
        className={
          styles.librarySection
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
              <FileAudio
                size={18}
              />
            </div>

            <div>
              <h2
                className={
                  styles.sectionTitle
                }
              >
                Músicas da playlist
              </h2>

              <p
                className={
                  styles.sectionDescription
                }
              >
                {playlist
                  ? `Arquivos disponíveis em "${playlist}".`
                  : "Selecione uma playlist para visualizar os arquivos."}
              </p>
            </div>
          </div>

          {playlist &&
            !loading && (
              <div
                className={
                  styles.libraryStats
                }
              >
                <div
                  className={
                    styles.statItem
                  }
                >
                  <FileAudio
                    size={14}
                  />

                  <span>
                    {
                      tracks.length
                    }
                  </span>
                </div>

                <div
                  className={
                    styles.statItem
                  }
                >
                  <HardDrive
                    size={14}
                  />

                  <span>
                    {formatFileSize(
                      totalSize,
                    )}
                  </span>
                </div>
              </div>
            )}
        </div>

        {/* ===================================================
            SEM PLAYLIST
        =================================================== */}

        {!playlist ? (
          <div
            className={
              styles.emptyState
            }
          >
            <FolderOpen
              size={30}
            />

            <strong>
              Selecione uma playlist
            </strong>

            <span>
              Escolha uma playlist acima para acessar
              os arquivos da biblioteca.
            </span>
          </div>
        ) : loading ? (
          /* =================================================
             CARREGANDO
          ================================================= */

          <div
            className={
              styles.emptyState
            }
          >
            <RefreshCw
              size={25}
              className={
                styles.spin
              }
            />

            <strong>
              Carregando músicas...
            </strong>

            <span>
              Aguarde enquanto consultamos os arquivos
              da rádio.
            </span>
          </div>
        ) : tracks.length ===
          0 ? (
          /* =================================================
             VAZIO
          ================================================= */

          <div
            className={
              styles.emptyState
            }
          >
            <FileAudio
              size={30}
            />

            <strong>
              Nenhuma música encontrada
            </strong>

            <span>
              Esta playlist ainda não possui arquivos MP3.
            </span>
          </div>
        ) : (
          /* =================================================
             LISTA
          ================================================= */

          <div
            className={
              styles.trackList
            }
          >
            {tracks.map(
              (track) => (
                <article
                  key={
                    track.name
                  }
                  className={
                    styles.trackCard
                  }
                >
                  <div
                    className={
                      styles.trackMain
                    }
                  >
                    <div
                      className={
                        styles.trackIcon
                      }
                    >
                      <FileAudio
                        size={21}
                      />
                    </div>

                    <div
                      className={
                        styles.trackInformation
                      }
                    >
                      <span
                        className={
                          styles.trackLabel
                        }
                      >
                        ARQUIVO MP3
                      </span>

                      <strong>
                        {
                          track.name
                        }
                      </strong>

                      <div
                        className={
                          styles.trackMeta
                        }
                      >
                        <span>
                          <HardDrive
                            size={
                              13
                            }
                          />

                          {formatFileSize(
                            track.size,
                          )}
                        </span>

                        <span>
                          <CalendarClock
                            size={
                              13
                            }
                          />

                          {formatDate(
                            track.modifiedAt,
                          )}
                        </span>
                      </div>
                    </div>
                  </div>

                  {canDelete && (
                    <button
                      type="button"
                      className={
                        styles.deleteButton
                      }
                      title="Excluir música"
                      aria-label={`Excluir ${track.name}`}
                      onClick={() =>
                        askDelete(
                          track.name,
                        )
                      }
                    >
                      <Trash2
                        size={18}
                      />
                    </button>
                  )}
                </article>
              ),
            )}
          </div>
        )}
      </section>

      {/* =====================================================
          MODAL DE EXCLUSÃO
      ===================================================== */}

      {pendingDelete && (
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
            aria-labelledby="delete-track-title"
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
              disabled={
                deleting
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
              EXCLUSÃO DE ARQUIVO
            </span>

            <h2
              id="delete-track-title"
              className={
                styles.modalTitle
              }
            >
              Excluir música?
            </h2>

            <p
              className={
                styles.modalText
              }
            >
              Você está prestes a excluir permanentemente:
            </p>

            <div
              className={
                styles.fileToDelete
              }
            >
              <FileAudio
                size={18}
              />

              <strong>
                {pendingDelete}
              </strong>
            </div>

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
                  O arquivo será removido da playlist{" "}
                  <b>
                    {playlist}
                  </b>
                  . Esta ação não poderá ser desfeita.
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
                  deleting
                }
                onClick={
                  closeDeleteModal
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
                  deleting
                }
                onClick={() =>
                  void confirmDelete()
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
                    <Trash2
                      size={17}
                    />

                    Excluir música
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