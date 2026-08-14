// src/app/(manager)/intervalos/IntervalClient.tsx

"use client";

import {
    type FormEvent,
    useCallback,
    useEffect,
    useMemo,
    useState,
} from "react";
import {
    Pencil,
    Power,
    PowerOff,
    Trash2,
    X,
} from "lucide-react";

import styles from "./styles.module.scss";

type DayValue =
    | "Mon"
    | "Tue"
    | "Wed"
    | "Thu"
    | "Fri"
    | "Sat"
    | "Sun";

type IntervalMode =
    | "songs_every_x_minutes"
    | "once_every_x_minutes"
    | "songs_every_x_tracks"
    | "songs_at_specific_minute"
    | "songs_daily_at_time"
    | "songs_specific_days"
    | "songs_every_x_hours";

type Playlist = {
    id: string;
    name: string;
};

type RadioInterval = {
    id: string;
    playlistId: string;
    playlist: string;
    mode: IntervalMode;
    description: string;
    playbackOrder: string;
    songsCount: number;
    intervalMinutes: number;
    intervalHour: number;
    intervalDays: DayValue[];
    intervalTracks: number;
    hoursInterval?: number;
    onAirMix: boolean;
    randomize: boolean;
    interruption: boolean;
    active: boolean;
};

type IntervalsResponse = {
    ok?: boolean;
    total?: number;
    playlists?: Playlist[];
    intervals?: RadioInterval[];
    error?: string;
};

type ActionResponse = {
    ok?: boolean;
    error?: string;
};

type IntervalPayload = {
    playlistId: string;
    mode: IntervalMode;
    songsCount: number;
    intervalMinutes: number;
    intervalHour: number;
    intervalTracks: number;
    hoursInterval: number;
    days: DayValue[];
    onAirMix: boolean;
    randomize: boolean;
    interruption: boolean;
};

const intervalModes: Array<{
    value: IntervalMode;
    label: string;
}> = [
        {
            value: "songs_every_x_minutes",
            label: "Tocar músicas a cada X minutos",
        },
        {
            value: "once_every_x_minutes",
            label: "Tocar toda a playlist a cada X minutos",
        },
        {
            value: "songs_every_x_tracks",
            label: "Tocar músicas após cada X músicas",
        },
        {
            value: "songs_at_specific_minute",
            label: "Tocar músicas em um minuto específico da hora",
        },
        {
            value: "songs_daily_at_time",
            label: "Tocar músicas diariamente em um horário",
        },
        {
            value: "songs_specific_days",
            label: "Tocar músicas em dias específicos",
        },
        {
            value: "songs_every_x_hours",
            label: "Tocar músicas a cada X horas",
        },
    ];

const weekdayOptions: Array<{
    value: DayValue;
    label: string;
}> = [
        { value: "Mon", label: "Segunda" },
        { value: "Tue", label: "Terça" },
        { value: "Wed", label: "Quarta" },
        { value: "Thu", label: "Quinta" },
        { value: "Fri", label: "Sexta" },
        { value: "Sat", label: "Sábado" },
        { value: "Sun", label: "Domingo" },
    ];

const hours = Array.from({ length: 24 }, (_item, index) =>
    String(index).padStart(2, "0")
);

const hourIntervals = ["1", "2", "3", "4", "6"];

async function readActionResponse(response: Response) {
    const responseText = await response.text();

    try {
        return JSON.parse(responseText) as ActionResponse;
    } catch {
        return {
            error:
                responseText.trim() ||
                `A operação respondeu HTTP ${response.status}.`,
        };
    }
}

function validateIntervalPayload(payload: IntervalPayload) {
    if (!payload.playlistId) {
        return "Selecione uma playlist.";
    }

    if (
        payload.mode === "songs_specific_days" &&
        payload.days.length === 0
    ) {
        return "Selecione pelo menos um dia da semana.";
    }

    if (!Number.isInteger(payload.songsCount) || payload.songsCount < 1) {
        return "A quantidade de músicas deve ser pelo menos 1.";
    }

    if (
        !Number.isInteger(payload.intervalMinutes) ||
        payload.intervalMinutes < 1
    ) {
        return "O intervalo deve ser pelo menos 1.";
    }

    const minuteLimitedModes: IntervalMode[] = [
        "songs_at_specific_minute",
        "songs_daily_at_time",
        "songs_specific_days",
        "songs_every_x_hours",
    ];

    if (
        minuteLimitedModes.includes(payload.mode) &&
        payload.intervalMinutes > 59
    ) {
        return "O minuto deve estar entre 1 e 59.";
    }

    if (
        payload.mode === "songs_every_x_tracks" &&
        (!Number.isInteger(payload.intervalTracks) ||
            payload.intervalTracks < 1)
    ) {
        return "A quantidade de músicas anteriores deve ser pelo menos 1.";
    }

    if (
        payload.mode === "songs_every_x_hours" &&
        (!Number.isInteger(payload.hoursInterval) || payload.hoursInterval < 1)
    ) {
        return "O intervalo em horas deve ser pelo menos 1.";
    }

    return null;
}

type IntervalClientProps = {
    canCreate: boolean;
    canEdit: boolean;
    canDelete: boolean;
};

export default function IntervalClient({
    canCreate,
    canEdit,
    canDelete,
}: IntervalClientProps) {
    const [playlists, setPlaylists] = useState<Playlist[]>([]);
    const [intervals, setIntervals] = useState<RadioInterval[]>([]);

    const [loading, setLoading] = useState(true);
    const [creating, setCreating] = useState(false);
    const [updatingId, setUpdatingId] = useState<string | null>(null);
    const [savingEditId, setSavingEditId] = useState<string | null>(null);
    const [deletingId, setDeletingId] = useState<string | null>(null);

    const [intervalToEdit, setIntervalToEdit] =
        useState<RadioInterval | null>(null);
    const [intervalToDelete, setIntervalToDelete] =
        useState<RadioInterval | null>(null);

    const [playlistId, setPlaylistId] = useState("");
    const [mode, setMode] = useState<IntervalMode>(
        "songs_every_x_minutes"
    );
    const [songsCount, setSongsCount] = useState("1");
    const [intervalMinutes, setIntervalMinutes] = useState("15");
    const [intervalHour, setIntervalHour] = useState("0");
    const [intervalTracks, setIntervalTracks] = useState("5");
    const [hoursInterval, setHoursInterval] = useState("1");
    const [selectedDays, setSelectedDays] = useState<DayValue[]>([]);
    const [onAirMix, setOnAirMix] = useState(false);
    const [randomize, setRandomize] = useState(false);
    const [interruption, setInterruption] = useState(true);

    const [editPlaylistId, setEditPlaylistId] = useState("");
    const [editMode, setEditMode] = useState<IntervalMode>(
        "songs_every_x_minutes"
    );
    const [editSongsCount, setEditSongsCount] = useState("1");
    const [editIntervalMinutes, setEditIntervalMinutes] = useState("15");
    const [editIntervalHour, setEditIntervalHour] = useState("0");
    const [editIntervalTracks, setEditIntervalTracks] = useState("5");
    const [editHoursInterval, setEditHoursInterval] = useState("1");
    const [editSelectedDays, setEditSelectedDays] = useState<DayValue[]>([]);
    const [editOnAirMix, setEditOnAirMix] = useState(false);
    const [editRandomize, setEditRandomize] = useState(false);
    const [editInterruption, setEditInterruption] = useState(true);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const loadIntervals = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const response = await fetch("/api/radio/intervals", {
                method: "GET",
                cache: "no-store",
            });

            const data = (await response.json()) as IntervalsResponse;

            if (!response.ok) {
                throw new Error(
                    data.error || "Não foi possível carregar os intervalos."
                );
            }

            setPlaylists(data.playlists || []);
            setIntervals(data.intervals || []);
        } catch (requestError) {
            setError(
                requestError instanceof Error
                    ? requestError.message
                    : "Não foi possível carregar os intervalos."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        void loadIntervals();
    }, [loadIntervals]);

    useEffect(() => {
        if (!intervalToDelete && !intervalToEdit) {
            return;
        }

        function closeModal(event: KeyboardEvent) {
            if (event.key !== "Escape") {
                return;
            }

            if (intervalToDelete && deletingId === null) {
                setIntervalToDelete(null);
            }

            if (intervalToEdit && savingEditId === null) {
                setIntervalToEdit(null);
            }
        }

        window.addEventListener("keydown", closeModal);

        return () => {
            window.removeEventListener("keydown", closeModal);
        };
    }, [intervalToDelete, intervalToEdit, deletingId, savingEditId]);

    const activeIntervals = useMemo(() => {
        return intervals.filter((interval) => interval.active).length;
    }, [intervals]);

    const inactiveIntervals = intervals.length - activeIntervals;

    const actionInProgress =
        creating ||
        updatingId !== null ||
        savingEditId !== null ||
        deletingId !== null;

    function toggleDay(day: DayValue, checked: boolean) {
        setSelectedDays((currentDays) => {
            if (checked) {
                return currentDays.includes(day)
                    ? currentDays
                    : [...currentDays, day];
            }

            return currentDays.filter((currentDay) => currentDay !== day);
        });
    }

    function toggleEditDay(day: DayValue, checked: boolean) {
        setEditSelectedDays((currentDays) => {
            if (checked) {
                return currentDays.includes(day)
                    ? currentDays
                    : [...currentDays, day];
            }

            return currentDays.filter((currentDay) => currentDay !== day);
        });
    }

    function resetForm() {
        setPlaylistId("");
        setMode("songs_every_x_minutes");
        setSongsCount("1");
        setIntervalMinutes("15");
        setIntervalHour("0");
        setIntervalTracks("5");
        setHoursInterval("1");
        setSelectedDays([]);
        setOnAirMix(false);
        setRandomize(false);
        setInterruption(true);
    }

    function buildCreatePayload(): IntervalPayload {
        return {
            playlistId,
            mode,
            songsCount: Number(songsCount),
            intervalMinutes: Number(intervalMinutes),
            intervalHour: Number(intervalHour),
            intervalTracks: Number(intervalTracks),
            hoursInterval: Number(hoursInterval),
            days: mode === "songs_specific_days" ? selectedDays : [],
            onAirMix:
                mode !== "songs_every_x_tracks" &&
                    mode !== "once_every_x_minutes"
                    ? onAirMix
                    : false,
            randomize,
            interruption,
        };
    }

    function buildEditPayload(): IntervalPayload {
        return {
            playlistId: editPlaylistId,
            mode: editMode,
            songsCount: Number(editSongsCount),
            intervalMinutes: Number(editIntervalMinutes),
            intervalHour: Number(editIntervalHour),
            intervalTracks: Number(editIntervalTracks),
            hoursInterval: Number(editHoursInterval),
            days:
                editMode === "songs_specific_days" ? editSelectedDays : [],
            onAirMix:
                editMode !== "songs_every_x_tracks" &&
                    editMode !== "once_every_x_minutes"
                    ? editOnAirMix
                    : false,
            randomize: editRandomize,
            interruption: editInterruption,
        };
    }

    function openEditModal(interval: RadioInterval) {
        if (!canEdit) {
            setError("Você não possui permissão para editar intervalos.");
            return;
        }

        const savedHoursInterval =
            interval.hoursInterval ||
            (interval.mode === "songs_every_x_hours"
                ? interval.intervalHour
                : 1);

        setError("");
        setSuccess("");
        setIntervalToDelete(null);
        setIntervalToEdit(interval);
        setEditPlaylistId(interval.playlistId);
        setEditMode(interval.mode);
        setEditSongsCount(String(Math.max(1, interval.songsCount || 1)));
        setEditIntervalMinutes(
            String(Math.max(1, interval.intervalMinutes || 1))
        );
        setEditIntervalHour(String(Math.max(0, interval.intervalHour || 0)));
        setEditIntervalTracks(
            String(Math.max(1, interval.intervalTracks || 1))
        );
        setEditHoursInterval(String(Math.max(1, savedHoursInterval || 1)));
        setEditSelectedDays(interval.intervalDays || []);
        setEditOnAirMix(interval.onAirMix);
        setEditRandomize(interval.randomize);
        setEditInterruption(interval.interruption);
    }

    async function createInterval(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (!canCreate) {
            setError("Você não possui permissão para criar intervalos.");
            return;
        }

        setError("");
        setSuccess("");

        const payload = buildCreatePayload();
        const validationError = validateIntervalPayload(payload);

        if (validationError) {
            setError(validationError);
            return;
        }

        setCreating(true);

        try {
            const response = await fetch("/api/radio/intervals", {
                method: "POST",
                headers: {
                    "content-type": "application/json",
                },
                body: JSON.stringify(payload),
            });

            const data = await readActionResponse(response);

            if (!response.ok) {
                throw new Error(
                    data.error || "Não foi possível criar o intervalo."
                );
            }

            resetForm();
            setSuccess("Intervalo criado com sucesso.");
            await loadIntervals();
        } catch (requestError) {
            setError(
                requestError instanceof Error
                    ? requestError.message
                    : "Não foi possível criar o intervalo."
            );
        } finally {
            setCreating(false);
        }
    }

    async function saveEditedInterval(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (!canEdit) {
            setError("Você não possui permissão para editar intervalos.");
            return;
        }

        if (!intervalToEdit) {
            return;
        }

        setError("");
        setSuccess("");

        const payload = buildEditPayload();
        const validationError = validateIntervalPayload(payload);

        if (validationError) {
            setError(validationError);
            return;
        }

        setSavingEditId(intervalToEdit.id);

        try {
            const response = await fetch(
                `/api/radio/intervals/${encodeURIComponent(intervalToEdit.id)}`,
                {
                    method: "PATCH",
                    headers: {
                        "content-type": "application/json",
                    },
                    body: JSON.stringify(payload),
                }
            );

            const data = await readActionResponse(response);

            if (!response.ok) {
                throw new Error(
                    data.error || "Não foi possível editar o intervalo."
                );
            }

            setIntervalToEdit(null);
            setSuccess("Intervalo editado com sucesso.");
            await loadIntervals();
        } catch (requestError) {
            setError(
                requestError instanceof Error
                    ? requestError.message
                    : "Não foi possível editar o intervalo."
            );
        } finally {
            setSavingEditId(null);
        }
    }

    async function toggleInterval(interval: RadioInterval) {
        if (!canEdit) {
            setError("Você não possui permissão para alterar intervalos.");
            return;
        }

        setError("");
        setSuccess("");
        setUpdatingId(interval.id);

        try {
            const response = await fetch(
                `/api/radio/intervals/${encodeURIComponent(interval.id)}/toggle`,
                {
                    method: "POST",
                    headers: {
                        "content-type": "application/json",
                    },
                    body: JSON.stringify({
                        active: !interval.active,
                    }),
                }
            );

            const data = await readActionResponse(response);

            if (!response.ok) {
                throw new Error(
                    data.error ||
                    "Não foi possível alterar o status do intervalo."
                );
            }

            setIntervals((currentIntervals) =>
                currentIntervals.map((currentInterval) => {
                    if (currentInterval.id !== interval.id) {
                        return currentInterval;
                    }

                    return {
                        ...currentInterval,
                        active: !interval.active,
                    };
                })
            );

            setSuccess(
                interval.active
                    ? "Intervalo desativado com sucesso."
                    : "Intervalo ativado com sucesso."
            );
        } catch (requestError) {
            setError(
                requestError instanceof Error
                    ? requestError.message
                    : "Não foi possível alterar o status do intervalo."
            );
        } finally {
            setUpdatingId(null);
        }
    }

    async function deleteInterval() {
        if (!canDelete) {
            setError("Você não possui permissão para excluir intervalos.");
            return;
        }

        if (!intervalToDelete) {
            return;
        }

        setError("");
        setSuccess("");
        setDeletingId(intervalToDelete.id);

        try {
            const response = await fetch(
                `/api/radio/intervals/${encodeURIComponent(intervalToDelete.id)}`,
                {
                    method: "DELETE",
                }
            );

            const data = await readActionResponse(response);

            if (!response.ok) {
                throw new Error(
                    data.error || "Não foi possível excluir o intervalo."
                );
            }

            setIntervalToDelete(null);
            setSuccess("Intervalo excluído com sucesso.");
            await loadIntervals();
        } catch (requestError) {
            setError(
                requestError instanceof Error
                    ? requestError.message
                    : "Não foi possível excluir o intervalo."
            );
        } finally {
            setDeletingId(null);
        }
    }

    const showsSongsCount = mode !== "once_every_x_minutes";
    const showsHour =
        mode === "songs_daily_at_time" || mode === "songs_specific_days";
    const showsTracks = mode === "songs_every_x_tracks";
    const showsHoursInterval = mode === "songs_every_x_hours";
    const minuteLabel =
        mode === "songs_every_x_minutes" ||
            mode === "once_every_x_minutes"
            ? "Intervalo em minutos"
            : "Minuto";
    const disablesOnAirMix =
        mode === "songs_every_x_tracks" ||
        mode === "once_every_x_minutes";

    const editShowsSongsCount = editMode !== "once_every_x_minutes";
    const editShowsHour =
        editMode === "songs_daily_at_time" ||
        editMode === "songs_specific_days";
    const editShowsTracks = editMode === "songs_every_x_tracks";
    const editShowsHoursInterval = editMode === "songs_every_x_hours";
    const editMinuteLabel =
        editMode === "songs_every_x_minutes" ||
            editMode === "once_every_x_minutes"
            ? "Intervalo em minutos"
            : "Minuto";
    const editDisablesOnAirMix =
        editMode === "songs_every_x_tracks" ||
        editMode === "once_every_x_minutes";

    return (
        <>
            <div className={styles.header}>
                <div>
                    <h1 className={styles.pageTitle}>Intervalos e vinhetas</h1>

                    <p className={styles.pageSubtitle}>
                        Configure comerciais, vinhetas e playlists reproduzidas
                        durante a programação.
                    </p>
                </div>

                <button
                    type="button"
                    className={styles.refreshButton}
                    disabled={loading || actionInProgress}
                    onClick={() => void loadIntervals()}
                >
                    {loading ? "Carregando..." : "Atualizar intervalos"}
                </button>
            </div>

            {error ? <div className={styles.error}>{error}</div> : null}
            {success ? <div className={styles.success}>{success}</div> : null}

            <section className={styles.createCard}>
                <h2 className={styles.createTitle}>Novo intervalo</h2>
                <p className={styles.createDescription}>
                    {canCreate
                        ? "Selecione a playlist e defina quando ela deve interromper a programação."
                        : "Você pode visualizar os intervalos, mas não possui permissão para criar novos intervalos."}
                </p>

                <form className={styles.formGrid} onSubmit={createInterval}>
                    <div className={styles.field}>
                        <label htmlFor="intervalPlaylist">Playlist</label>
                        <select
                            id="intervalPlaylist"
                            value={playlistId}
                            disabled={actionInProgress || !canCreate}
                            onChange={(event) => setPlaylistId(event.target.value)}
                        >
                            <option value="">Selecione uma playlist</option>
                            {playlists.map((playlist) => (
                                <option key={playlist.id} value={playlist.id}>
                                    {playlist.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className={`${styles.field} ${styles.fullWidth}`}>
                        <label htmlFor="intervalMode">Tipo de intervalo</label>
                        <select
                            id="intervalMode"
                            value={mode}
                            disabled={actionInProgress || !canCreate}
                            onChange={(event) => {
                                const selectedMode = event.target.value as IntervalMode;
                                setMode(selectedMode);

                                if (selectedMode !== "songs_specific_days") {
                                    setSelectedDays([]);
                                }

                                if (
                                    selectedMode === "songs_every_x_tracks" ||
                                    selectedMode === "once_every_x_minutes"
                                ) {
                                    setOnAirMix(false);
                                }
                            }}
                        >
                            {intervalModes.map((intervalMode) => (
                                <option key={intervalMode.value} value={intervalMode.value}>
                                    {intervalMode.label}
                                </option>
                            ))}
                        </select>
                    </div>

                    {showsSongsCount ? (
                        <div className={styles.field}>
                            <label htmlFor="songsCount">Número de músicas</label>
                            <input
                                id="songsCount"
                                type="number"
                                min="1"
                                value={songsCount}
                                disabled={actionInProgress || !canCreate}
                                onChange={(event) => setSongsCount(event.target.value)}
                            />
                        </div>
                    ) : null}

                    {showsTracks ? (
                        <div className={styles.field}>
                            <label htmlFor="intervalTracks">Após quantas músicas</label>
                            <input
                                id="intervalTracks"
                                type="number"
                                min="1"
                                value={intervalTracks}
                                disabled={actionInProgress || !canCreate}
                                onChange={(event) => setIntervalTracks(event.target.value)}
                            />
                        </div>
                    ) : null}

                    {showsHoursInterval ? (
                        <div className={styles.field}>
                            <label htmlFor="hoursInterval">Intervalo em horas</label>
                            <select
                                id="hoursInterval"
                                value={hoursInterval}
                                disabled={actionInProgress || !canCreate}
                                onChange={(event) => setHoursInterval(event.target.value)}
                            >
                                {hourIntervals.map((hourInterval) => (
                                    <option key={hourInterval} value={hourInterval}>
                                        A cada {hourInterval} hora
                                        {hourInterval === "1" ? "" : "s"}
                                    </option>
                                ))}
                            </select>
                        </div>
                    ) : null}

                    {!showsTracks ? (
                        <div className={styles.field}>
                            <label htmlFor="intervalMinutes">{minuteLabel}</label>
                            <input
                                id="intervalMinutes"
                                type="number"
                                min="1"
                                max={
                                    mode === "songs_every_x_minutes" ||
                                        mode === "once_every_x_minutes"
                                        ? undefined
                                        : 59
                                }
                                value={intervalMinutes}
                                disabled={actionInProgress || !canCreate}
                                onChange={(event) => setIntervalMinutes(event.target.value)}
                            />
                        </div>
                    ) : null}

                    {showsHour ? (
                        <div className={styles.field}>
                            <label htmlFor="intervalHour">Hora</label>
                            <select
                                id="intervalHour"
                                value={intervalHour}
                                disabled={actionInProgress || !canCreate}
                                onChange={(event) => setIntervalHour(event.target.value)}
                            >
                                {hours.map((hour) => (
                                    <option key={hour} value={String(Number(hour))}>
                                        {hour}
                                    </option>
                                ))}
                            </select>
                        </div>
                    ) : null}

                    {mode === "songs_specific_days" ? (
                        <div className={styles.fullWidth}>
                            <div className={styles.optionsGrid}>
                                {weekdayOptions.map((day) => (
                                    <label key={day.value} className={styles.checkbox}>
                                        <input
                                            type="checkbox"
                                            checked={selectedDays.includes(day.value)}
                                            disabled={actionInProgress || !canCreate}
                                            onChange={(event) =>
                                                toggleDay(day.value, event.target.checked)
                                            }
                                        />
                                        <span>{day.label}</span>
                                    </label>
                                ))}
                            </div>
                        </div>
                    ) : null}

                    <div className={styles.fullWidth}>
                        <div className={styles.optionsGrid}>
                            <label className={styles.checkbox}>
                                <input
                                    type="checkbox"
                                    checked={onAirMix}
                                    disabled={actionInProgress || !canCreate || disablesOnAirMix}
                                    onChange={(event) => setOnAirMix(event.target.checked)}
                                />
                                <span>Sobre a Música</span>
                            </label>

                            <label className={styles.checkbox}>
                                <input
                                    type="checkbox"
                                    checked={randomize}
                                    disabled={actionInProgress || !canCreate}
                                    onChange={(event) => setRandomize(event.target.checked)}
                                />
                                <span>Reprodução aleatória</span>
                            </label>

                            <label className={styles.checkbox}>
                                <input
                                    type="checkbox"
                                    checked={interruption}
                                    disabled={actionInProgress || !canCreate}
                                    onChange={(event) => setInterruption(event.target.checked)}
                                />
                                <span>Interromper playlists agendadas</span>
                            </label>
                        </div>
                    </div>

                    <button
                        type="submit"
                        className={styles.createButton}
                        disabled={!canCreate || actionInProgress || loading}
                    >
                        {creating ? "Criando intervalo..." : "Adicionar intervalo"}
                    </button>
                </form>
            </section>

            <section className={styles.summaryGrid}>
                <article className={styles.summaryCard}>
                    <span>Total de intervalos</span>
                    <strong>{intervals.length}</strong>
                </article>

                <article className={styles.summaryCard}>
                    <span>Ativos</span>
                    <strong>{activeIntervals}</strong>
                </article>

                <article className={styles.summaryCard}>
                    <span>Inativos</span>
                    <strong>{inactiveIntervals}</strong>
                </article>
            </section>

            <section className={styles.tableWrapper}>
                {loading && intervals.length === 0 ? (
                    <div className={styles.emptyState}>Carregando intervalos...</div>
                ) : null}

                {!loading && intervals.length === 0 && !error ? (
                    <div className={styles.emptyState}>
                        Nenhum intervalo configurado.
                    </div>
                ) : null}

                {intervals.length > 0 ? (
                    <table className={styles.table}>
                        <thead>
                            <tr>
                                <th>Playlist</th>
                                <th>Tipo de intervalo</th>
                                <th>Ordem</th>
                                <th>Sobre a Música</th>
                                <th>Interrupção</th>
                                <th>Status</th>
                                <th>Ações</th>
                            </tr>
                        </thead>

                        <tbody>
                            {intervals.map((interval) => (
                                <tr key={interval.id}>
                                    <td>
                                        <span className={styles.playlistName}>
                                            {interval.playlist}
                                        </span>
                                    </td>

                                    <td>
                                        <span className={styles.description}>
                                            {interval.description || "-"}
                                        </span>
                                    </td>

                                    <td>
                                        <span className={styles.badge}>
                                            {interval.playbackOrder || "Normal"}
                                        </span>
                                    </td>

                                    <td>
                                        <span className={styles.badge}>
                                            {interval.onAirMix ? "Ativado" : "Desativado"}
                                        </span>
                                    </td>

                                    <td>
                                        <span className={styles.badge}>
                                            {interval.interruption ? "Permitida" : "Bloqueada"}
                                        </span>
                                    </td>

                                    <td>
                                        <span
                                            className={
                                                interval.active ? styles.active : styles.inactive
                                            }
                                        >
                                            {interval.active ? "Ativo" : "Inativo"}
                                        </span>
                                    </td>

                                    <td>
                                        <div className={styles.actions}>
                                            <button
                                                type="button"
                                                className={`${styles.iconButton} ${styles.editButton}`}
                                                disabled={!canEdit || actionInProgress}
                                                title={
                                                    canEdit
                                                        ? "Editar intervalo"
                                                        : "Sem permissão para editar intervalos"
                                                }
                                                aria-label={`Editar intervalo da playlist ${interval.playlist}`}
                                                onClick={() => openEditModal(interval)}
                                            >
                                                <Pencil size={18} />
                                            </button>

                                            <button
                                                type="button"
                                                className={`${styles.iconButton} ${interval.active
                                                    ? styles.toggleButton
                                                    : styles.toggleButtonInactive
                                                    }`}
                                                disabled={!canEdit || actionInProgress}
                                                title={
                                                    !canEdit
                                                        ? "Sem permissão para alterar intervalos"
                                                        : interval.active
                                                            ? "Desativar intervalo"
                                                            : "Ativar intervalo"
                                                }
                                                aria-label={
                                                    interval.active
                                                        ? "Desativar intervalo"
                                                        : "Ativar intervalo"
                                                }
                                                onClick={() => void toggleInterval(interval)}
                                            >
                                                {updatingId === interval.id ? (
                                                    <span aria-hidden="true">...</span>
                                                ) : interval.active ? (
                                                    <PowerOff size={18} />
                                                ) : (
                                                    <Power size={18} />
                                                )}
                                            </button>

                                            <button
                                                type="button"
                                                className={`${styles.iconButton} ${styles.deleteButton}`}
                                                disabled={!canDelete || actionInProgress}
                                                title={
                                                    canDelete
                                                        ? "Excluir intervalo"
                                                        : "Sem permissão para excluir intervalos"
                                                }
                                                aria-label={`Excluir intervalo da playlist ${interval.playlist}`}
                                                onClick={() => {
                                                    if (!canDelete) {
                                                        setError(
                                                            "Você não possui permissão para excluir intervalos.",
                                                        );
                                                        return;
                                                    }

                                                    setError("");
                                                    setSuccess("");
                                                    setIntervalToEdit(null);
                                                    setIntervalToDelete(interval);
                                                }}
                                            >
                                                <Trash2 size={18} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                ) : null}
            </section>

            {canEdit && intervalToEdit ? (
                <div
                    className={styles.modalBackdrop}
                    role="presentation"
                    onMouseDown={(event) => {
                        if (
                            event.target === event.currentTarget &&
                            savingEditId === null
                        ) {
                            setIntervalToEdit(null);
                        }
                    }}
                >
                    <section
                        className={styles.modal}
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="editIntervalTitle"
                        style={{
                            width: "min(760px, 100%)",
                            maxHeight: "calc(100vh - 48px)",
                            overflowY: "auto",
                        }}
                    >
                        <form onSubmit={saveEditedInterval}>
                            <header className={styles.modalHeader}>
                                <div>
                                    <h2 id="editIntervalTitle">Editar intervalo</h2>
                                    <p>
                                        Altere as configurações da playlist {intervalToEdit.playlist}.
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    className={styles.closeButton}
                                    disabled={savingEditId !== null}
                                    title="Fechar"
                                    aria-label="Fechar"
                                    onClick={() => setIntervalToEdit(null)}
                                >
                                    <X size={19} />
                                </button>
                            </header>

                            <div className={styles.modalBody}>
                                <div className={styles.formGrid}>
                                    <div className={styles.field}>
                                        <label htmlFor="editIntervalPlaylist">Playlist</label>
                                        <select
                                            id="editIntervalPlaylist"
                                            value={editPlaylistId}
                                            disabled={savingEditId !== null}
                                            onChange={(event) =>
                                                setEditPlaylistId(event.target.value)
                                            }
                                        >
                                            <option value="">Selecione uma playlist</option>
                                            {playlists.map((playlist) => (
                                                <option key={playlist.id} value={playlist.id}>
                                                    {playlist.name}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className={`${styles.field} ${styles.fullWidth}`}>
                                        <label htmlFor="editIntervalMode">
                                            Tipo de intervalo
                                        </label>
                                        <select
                                            id="editIntervalMode"
                                            value={editMode}
                                            disabled={savingEditId !== null}
                                            onChange={(event) => {
                                                const selectedMode =
                                                    event.target.value as IntervalMode;

                                                setEditMode(selectedMode);

                                                if (selectedMode !== "songs_specific_days") {
                                                    setEditSelectedDays([]);
                                                }

                                                if (
                                                    selectedMode === "songs_every_x_tracks" ||
                                                    selectedMode === "once_every_x_minutes"
                                                ) {
                                                    setEditOnAirMix(false);
                                                }
                                            }}
                                        >
                                            {intervalModes.map((intervalMode) => (
                                                <option
                                                    key={intervalMode.value}
                                                    value={intervalMode.value}
                                                >
                                                    {intervalMode.label}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    {editShowsSongsCount ? (
                                        <div className={styles.field}>
                                            <label htmlFor="editSongsCount">
                                                Número de músicas
                                            </label>
                                            <input
                                                id="editSongsCount"
                                                type="number"
                                                min="1"
                                                value={editSongsCount}
                                                disabled={savingEditId !== null}
                                                onChange={(event) =>
                                                    setEditSongsCount(event.target.value)
                                                }
                                            />
                                        </div>
                                    ) : null}

                                    {editShowsTracks ? (
                                        <div className={styles.field}>
                                            <label htmlFor="editIntervalTracks">
                                                Após quantas músicas
                                            </label>
                                            <input
                                                id="editIntervalTracks"
                                                type="number"
                                                min="1"
                                                value={editIntervalTracks}
                                                disabled={savingEditId !== null}
                                                onChange={(event) =>
                                                    setEditIntervalTracks(event.target.value)
                                                }
                                            />
                                        </div>
                                    ) : null}

                                    {editShowsHoursInterval ? (
                                        <div className={styles.field}>
                                            <label htmlFor="editHoursInterval">
                                                Intervalo em horas
                                            </label>
                                            <select
                                                id="editHoursInterval"
                                                value={editHoursInterval}
                                                disabled={savingEditId !== null}
                                                onChange={(event) =>
                                                    setEditHoursInterval(event.target.value)
                                                }
                                            >
                                                {hourIntervals.map((hourInterval) => (
                                                    <option key={hourInterval} value={hourInterval}>
                                                        A cada {hourInterval} hora
                                                        {hourInterval === "1" ? "" : "s"}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                    ) : null}

                                    {!editShowsTracks ? (
                                        <div className={styles.field}>
                                            <label htmlFor="editIntervalMinutes">
                                                {editMinuteLabel}
                                            </label>
                                            <input
                                                id="editIntervalMinutes"
                                                type="number"
                                                min="1"
                                                max={
                                                    editMode === "songs_every_x_minutes" ||
                                                        editMode === "once_every_x_minutes"
                                                        ? undefined
                                                        : 59
                                                }
                                                value={editIntervalMinutes}
                                                disabled={savingEditId !== null}
                                                onChange={(event) =>
                                                    setEditIntervalMinutes(event.target.value)
                                                }
                                            />
                                        </div>
                                    ) : null}

                                    {editShowsHour ? (
                                        <div className={styles.field}>
                                            <label htmlFor="editIntervalHour">Hora</label>
                                            <select
                                                id="editIntervalHour"
                                                value={editIntervalHour}
                                                disabled={savingEditId !== null}
                                                onChange={(event) =>
                                                    setEditIntervalHour(event.target.value)
                                                }
                                            >
                                                {hours.map((hour) => (
                                                    <option key={hour} value={String(Number(hour))}>
                                                        {hour}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                    ) : null}

                                    {editMode === "songs_specific_days" ? (
                                        <div className={styles.fullWidth}>
                                            <div className={styles.optionsGrid}>
                                                {weekdayOptions.map((day) => (
                                                    <label key={day.value} className={styles.checkbox}>
                                                        <input
                                                            type="checkbox"
                                                            checked={editSelectedDays.includes(day.value)}
                                                            disabled={savingEditId !== null}
                                                            onChange={(event) =>
                                                                toggleEditDay(day.value, event.target.checked)
                                                            }
                                                        />
                                                        <span>{day.label}</span>
                                                    </label>
                                                ))}
                                            </div>
                                        </div>
                                    ) : null}

                                    <div className={styles.fullWidth}>
                                        <div className={styles.optionsGrid}>
                                            <label className={styles.checkbox}>
                                                <input
                                                    type="checkbox"
                                                    checked={editOnAirMix}
                                                    disabled={
                                                        savingEditId !== null || editDisablesOnAirMix
                                                    }
                                                    onChange={(event) =>
                                                        setEditOnAirMix(event.target.checked)
                                                    }
                                                />
                                                <span>Sobre a Música</span>
                                            </label>

                                            <label className={styles.checkbox}>
                                                <input
                                                    type="checkbox"
                                                    checked={editRandomize}
                                                    disabled={savingEditId !== null}
                                                    onChange={(event) =>
                                                        setEditRandomize(event.target.checked)
                                                    }
                                                />
                                                <span>Reprodução aleatória</span>
                                            </label>

                                            <label className={styles.checkbox}>
                                                <input
                                                    type="checkbox"
                                                    checked={editInterruption}
                                                    disabled={savingEditId !== null}
                                                    onChange={(event) =>
                                                        setEditInterruption(event.target.checked)
                                                    }
                                                />
                                                <span>Interromper playlists agendadas</span>
                                            </label>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <footer className={styles.modalFooter}>
                                <button
                                    type="button"
                                    className={styles.cancelButton}
                                    disabled={savingEditId !== null}
                                    onClick={() => setIntervalToEdit(null)}
                                >
                                    Cancelar
                                </button>

                                <button
                                    type="submit"
                                    className={styles.createButton}
                                    disabled={savingEditId !== null}
                                >
                                    {savingEditId ? "Salvando..." : "Salvar alterações"}
                                </button>
                            </footer>
                        </form>
                    </section>
                </div>
            ) : null}

            {canDelete && intervalToDelete ? (
                <div
                    className={styles.modalBackdrop}
                    role="presentation"
                    onMouseDown={(event) => {
                        if (
                            event.target === event.currentTarget &&
                            deletingId === null
                        ) {
                            setIntervalToDelete(null);
                        }
                    }}
                >
                    <section
                        className={styles.modal}
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="deleteIntervalTitle"
                    >
                        <header className={styles.modalHeader}>
                            <div>
                                <h2 id="deleteIntervalTitle">Confirmar exclusão</h2>
                                <p>
                                    Esta ação removerá o intervalo configurado no SonicPanel.
                                </p>
                            </div>

                            <button
                                type="button"
                                className={styles.closeButton}
                                disabled={deletingId !== null}
                                title="Fechar"
                                aria-label="Fechar"
                                onClick={() => setIntervalToDelete(null)}
                            >
                                <X size={19} />
                            </button>
                        </header>

                        <div className={styles.modalBody}>
                            <p className={styles.confirmText}>
                                Deseja realmente excluir o intervalo da playlist{" "}
                                <span className={styles.confirmPlaylist}>
                                    {intervalToDelete.playlist}
                                </span>
                                ?
                            </p>

                            <p className={styles.warningText}>
                                {intervalToDelete.description || "Intervalo configurado"}.
                                Esta ação não poderá ser desfeita.
                            </p>
                        </div>

                        <footer className={styles.modalFooter}>
                            <button
                                type="button"
                                className={styles.cancelButton}
                                disabled={deletingId !== null}
                                onClick={() => setIntervalToDelete(null)}
                            >
                                Cancelar
                            </button>

                            <button
                                type="button"
                                className={styles.dangerButton}
                                disabled={deletingId !== null}
                                onClick={() => void deleteInterval()}
                            >
                                {deletingId ? "Excluindo..." : "Confirmar exclusão"}
                            </button>
                        </footer>
                    </section>
                </div>
            ) : null}
        </>
    );
}
