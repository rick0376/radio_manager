// src/app/(manager)/agenda/AgendaClient.tsx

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

type RepeatMode = "once" | "SpecificDaily";

type Schedule = {
    id: string;
    playlist: string;
    startDate: string;
    startTime: string;
    endTime: string;
    mode: string;
    jingleStart: string;
    jingleEnd: string;
    repeat: string;
    status: string;
    active: boolean;
};

type Playlist = {
    id: string;
    name: string;
};

type SchedulesResponse = {
    ok?: boolean;
    status?: number;
    total?: number;
    schedules?: Schedule[];
    playlists?: Playlist[];
    error?: string;
};

type ActionResponse = {
    ok?: boolean;
    id?: string;
    active?: boolean;
    error?: string;
    panelResponse?: string;
    panelStatus?: number;
};

type AgendaClientProps = {
    canCreate: boolean;
    canEdit: boolean;
    canDelete: boolean;
};

const weekdayOptions: Array<{
    value: DayValue;
    label: string;
    abbreviation: string;
}> = [
        {
            value: "Mon",
            label: "Segunda",
            abbreviation: "Seg",
        },
        {
            value: "Tue",
            label: "Terça",
            abbreviation: "Ter",
        },
        {
            value: "Wed",
            label: "Quarta",
            abbreviation: "Qua",
        },
        {
            value: "Thu",
            label: "Quinta",
            abbreviation: "Qui",
        },
        {
            value: "Fri",
            label: "Sexta",
            abbreviation: "Sex",
        },
        {
            value: "Sat",
            label: "Sábado",
            abbreviation: "Sáb",
        },
        {
            value: "Sun",
            label: "Domingo",
            abbreviation: "Dom",
        },
    ];

const monthNumbers: Record<string, string> = {
    January: "01",
    February: "02",
    March: "03",
    April: "04",
    May: "05",
    June: "06",
    July: "07",
    August: "08",
    September: "09",
    October: "10",
    November: "11",
    December: "12",
};

const hours = Array.from(
    {
        length: 24,
    },
    (_item, index) => String(index).padStart(2, "0")
);

const minutes = Array.from(
    {
        length: 60,
    },
    (_item, index) => String(index).padStart(2, "0")
);

function parseScheduleDate(value: string) {
    const match = value.match(
        /^(\d{1,2})\/([A-Za-z]+)\/(\d{4})$/
    );

    if (!match) {
        return "";
    }

    const [, day, monthName, year] = match;
    const month = monthNumbers[monthName];

    if (!month) {
        return "";
    }

    return `${year}-${month}-${day.padStart(2, "0")}`;
}

function parseScheduleTime(value: string) {
    const match = value.match(/^(\d{2}):(\d{2})$/);

    return {
        hour: match?.[1] || "00",
        minute: match?.[2] || "00",
    };
}

function parseRepeatMode(value: string): RepeatMode {
    return value.includes("Dias Específicos")
        ? "SpecificDaily"
        : "once";
}

function parseSelectedDays(value: string): DayValue[] {
    if (!value.includes("Dias Específicos")) {
        return [];
    }

    return weekdayOptions
        .filter((day) => value.includes(day.abbreviation))
        .map((day) => day.value);
}

function normalizePlaylistName(value: string) {
    return value.replace(/\s+\(Ativo\)$/i, "").trim();
}

async function readActionResponse(response: Response) {
    const responseText = await response.text();

    try {
        return JSON.parse(responseText) as ActionResponse;
    } catch {
        return {
            error:
                responseText.trim() ||
                `A operação respondeu HTTP ${response.status}.`,
        } satisfies ActionResponse;
    }
}

export default function AgendaClient({
    canCreate,
    canEdit,
    canDelete,
}: AgendaClientProps) {
    const [schedules, setSchedules] = useState<Schedule[]>([]);
    const [playlists, setPlaylists] = useState<Playlist[]>([]);

    const [loading, setLoading] = useState(true);
    const [creating, setCreating] = useState(false);
    const [updatingId, setUpdatingId] = useState<string | null>(
        null
    );
    const [deletingId, setDeletingId] = useState<string | null>(
        null
    );
    const [savingEdit, setSavingEdit] = useState(false);

    const [playlistId, setPlaylistId] = useState("");
    const [date, setDate] = useState("");
    const [startHour, setStartHour] = useState("00");
    const [startMinute, setStartMinute] = useState("00");
    const [repeatMode, setRepeatMode] =
        useState<RepeatMode>("once");
    const [selectedDays, setSelectedDays] = useState<
        DayValue[]
    >([]);

    const [editingSchedule, setEditingSchedule] =
        useState<Schedule | null>(null);

    const [editPlaylistId, setEditPlaylistId] = useState("");
    const [editDate, setEditDate] = useState("");
    const [editStartHour, setEditStartHour] = useState("00");
    const [editStartMinute, setEditStartMinute] =
        useState("00");
    const [editRepeatMode, setEditRepeatMode] =
        useState<RepeatMode>("once");
    const [editSelectedDays, setEditSelectedDays] = useState<
        DayValue[]
    >([]);

    const [scheduleToDelete, setScheduleToDelete] =
        useState<Schedule | null>(null);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const actionInProgress =
        creating ||
        savingEdit ||
        updatingId !== null ||
        deletingId !== null;

    const loadSchedules = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const response = await fetch("/api/radio/schedules", {
                method: "GET",
                cache: "no-store",
            });

            const data =
                (await response.json()) as SchedulesResponse;

            if (!response.ok) {
                throw new Error(
                    data.error ||
                    "Não foi possível carregar os agendamentos."
                );
            }

            setSchedules(data.schedules || []);
            setPlaylists(data.playlists || []);
        } catch (requestError) {
            const message =
                requestError instanceof Error
                    ? requestError.message
                    : "Não foi possível carregar os agendamentos.";

            setError(message);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        void loadSchedules();
    }, [loadSchedules]);

    useEffect(() => {
        if (!editingSchedule && !scheduleToDelete) {
            return;
        }

        function closeModal(event: KeyboardEvent) {
            if (event.key !== "Escape" || actionInProgress) {
                return;
            }

            setEditingSchedule(null);
            setScheduleToDelete(null);
        }

        window.addEventListener("keydown", closeModal);

        return () => {
            window.removeEventListener("keydown", closeModal);
        };
    }, [
        editingSchedule,
        scheduleToDelete,
        actionInProgress,
    ]);

    const activeSchedules = useMemo(() => {
        return schedules.filter((schedule) => schedule.active)
            .length;
    }, [schedules]);

    const inactiveSchedules =
        schedules.length - activeSchedules;

    function changeSelectedDay(
        value: DayValue,
        checked: boolean,
        currentDays: DayValue[],
        updateDays: (
            value:
                | DayValue[]
                | ((current: DayValue[]) => DayValue[])
        ) => void
    ) {
        if (checked) {
            if (!currentDays.includes(value)) {
                updateDays([...currentDays, value]);
            }

            return;
        }

        updateDays(
            currentDays.filter((currentDay) => currentDay !== value)
        );
    }

    async function createSchedule(
        event: FormEvent<HTMLFormElement>
    ) {
        event.preventDefault();

        if (!canCreate) {
            setError(
                "Você não possui permissão para criar agendamentos."
            );
            return;
        }

        setError("");
        setSuccess("");

        if (!playlistId) {
            setError("Selecione uma playlist.");
            return;
        }

        if (!date) {
            setError("Selecione a data do agendamento.");
            return;
        }

        if (
            repeatMode === "SpecificDaily" &&
            selectedDays.length === 0
        ) {
            setError("Selecione pelo menos um dia da semana.");
            return;
        }

        setCreating(true);

        try {
            const response = await fetch("/api/radio/schedules", {
                method: "POST",
                headers: {
                    "content-type": "application/json",
                },
                body: JSON.stringify({
                    playlistId,
                    date,
                    startHour,
                    startMinute,
                    repeatMode,
                    days:
                        repeatMode === "SpecificDaily"
                            ? selectedDays
                            : [],
                }),
            });

            const data = await readActionResponse(response);

            if (!response.ok) {
                throw new Error(
                    data.error ||
                    "Não foi possível criar o agendamento."
                );
            }

            setSuccess("Agendamento criado com sucesso.");
            setPlaylistId("");
            setDate("");
            setStartHour("00");
            setStartMinute("00");
            setRepeatMode("once");
            setSelectedDays([]);

            await loadSchedules();
        } catch (requestError) {
            const message =
                requestError instanceof Error
                    ? requestError.message
                    : "Não foi possível criar o agendamento.";

            setError(message);
        } finally {
            setCreating(false);
        }
    }

    async function toggleSchedule(schedule: Schedule) {
        if (!canEdit) {
            setError(
                "Você não possui permissão para editar agendamentos."
            );
            return;
        }

        setUpdatingId(schedule.id);
        setError("");
        setSuccess("");

        try {
            const response = await fetch(
                `/api/radio/schedules/${encodeURIComponent(
                    schedule.id
                )}/toggle`,
                {
                    method: "POST",
                    headers: {
                        "content-type": "application/json",
                    },
                    body: JSON.stringify({
                        active: !schedule.active,
                    }),
                }
            );

            const data = await readActionResponse(response);

            if (!response.ok) {
                throw new Error(
                    data.error ||
                    "Não foi possível alterar o agendamento."
                );
            }

            setSchedules((currentSchedules) =>
                currentSchedules.map((currentSchedule) => {
                    if (currentSchedule.id !== schedule.id) {
                        return currentSchedule;
                    }

                    return {
                        ...currentSchedule,
                        active:
                            typeof data.active === "boolean"
                                ? data.active
                                : !schedule.active,
                    };
                })
            );
        } catch (requestError) {
            const message =
                requestError instanceof Error
                    ? requestError.message
                    : "Não foi possível alterar o agendamento.";

            setError(message);
        } finally {
            setUpdatingId(null);
        }
    }

    function openEditModal(schedule: Schedule) {
        if (!canEdit) {
            setError(
                "Você não possui permissão para editar agendamentos."
            );
            return;
        }

        setError("");
        setSuccess("");

        const normalizedSchedulePlaylist =
            normalizePlaylistName(schedule.playlist);

        const matchingPlaylist = playlists.find(
            (playlist) =>
                normalizePlaylistName(playlist.name) ===
                normalizedSchedulePlaylist
        );

        const parsedTime = parseScheduleTime(
            schedule.startTime
        );

        setEditPlaylistId(matchingPlaylist?.id || "");
        setEditDate(parseScheduleDate(schedule.startDate));
        setEditStartHour(parsedTime.hour);
        setEditStartMinute(parsedTime.minute);
        setEditRepeatMode(
            parseRepeatMode(schedule.repeat)
        );
        setEditSelectedDays(
            parseSelectedDays(schedule.repeat)
        );
        setEditingSchedule(schedule);
    }

    async function updateSchedule(
        event: FormEvent<HTMLFormElement>
    ) {
        event.preventDefault();

        if (!canEdit) {
            setError(
                "Você não possui permissão para editar agendamentos."
            );
            return;
        }

        if (!editingSchedule) {
            return;
        }

        setError("");
        setSuccess("");

        if (!editPlaylistId) {
            setError("Selecione a playlist da edição.");
            return;
        }

        if (!editDate) {
            setError("Selecione a data da edição.");
            return;
        }

        if (
            editRepeatMode === "SpecificDaily" &&
            editSelectedDays.length === 0
        ) {
            setError("Selecione pelo menos um dia da semana.");
            return;
        }

        setSavingEdit(true);
        setUpdatingId(editingSchedule.id);

        try {
            const response = await fetch(
                `/api/radio/schedules/${encodeURIComponent(
                    editingSchedule.id
                )}`,
                {
                    method: "PATCH",
                    headers: {
                        "content-type": "application/json",
                    },
                    body: JSON.stringify({
                        playlistId: editPlaylistId,
                        date: editDate,
                        startHour: editStartHour,
                        startMinute: editStartMinute,
                        repeatMode: editRepeatMode,
                        days:
                            editRepeatMode === "SpecificDaily"
                                ? editSelectedDays
                                : [],
                    }),
                }
            );

            const data = await readActionResponse(response);

            if (!response.ok) {
                throw new Error(
                    data.error ||
                    "Não foi possível editar o agendamento."
                );
            }

            setEditingSchedule(null);
            setSuccess("Agendamento alterado com sucesso.");

            await loadSchedules();
        } catch (requestError) {
            const message =
                requestError instanceof Error
                    ? requestError.message
                    : "Não foi possível editar o agendamento.";

            setError(message);
        } finally {
            setSavingEdit(false);
            setUpdatingId(null);
        }
    }

    async function deleteSchedule() {
        if (!canDelete) {
            setError(
                "Você não possui permissão para excluir agendamentos."
            );
            return;
        }

        if (!scheduleToDelete) {
            return;
        }

        setError("");
        setSuccess("");
        setDeletingId(scheduleToDelete.id);

        try {
            const response = await fetch(
                `/api/radio/schedules/${encodeURIComponent(
                    scheduleToDelete.id
                )}`,
                {
                    method: "DELETE",
                }
            );

            const data = await readActionResponse(response);

            if (!response.ok) {
                throw new Error(
                    data.error ||
                    "Não foi possível excluir o agendamento."
                );
            }

            setScheduleToDelete(null);
            setSuccess("Agendamento excluído com sucesso.");

            await loadSchedules();
        } catch (requestError) {
            const message =
                requestError instanceof Error
                    ? requestError.message
                    : "Não foi possível excluir o agendamento.";

            setError(message);
        } finally {
            setDeletingId(null);
        }
    }

    return (
        <>
            <div className={styles.header}>
                <div>
                    <h1 className={styles.pageTitle}>
                        Programação agendada
                    </h1>

                    <p className={styles.pageSubtitle}>
                        Visualize e gerencie os horários das playlists
                        da rádio.
                    </p>
                </div>

                <button
                    type="button"
                    className={styles.refreshButton}
                    disabled={loading || actionInProgress}
                    onClick={() => void loadSchedules()}
                >
                    {loading ? "Carregando..." : "Atualizar agenda"}
                </button>
            </div>

            {error ? (
                <div className={styles.error}>{error}</div>
            ) : null}

            {success ? (
                <div className={styles.success}>{success}</div>
            ) : null}

            <section className={styles.createCard}>
                <h2 className={styles.createTitle}>
                    Novo agendamento
                </h2>

                <p className={styles.createDescription}>
                    {canCreate
                        ? "Selecione a playlist, a data e o horário de início."
                        : "Você pode visualizar a agenda, mas não possui permissão para criar agendamentos."}
                </p>

                <form
                    className={styles.createForm}
                    onSubmit={createSchedule}
                >
                    <div className={styles.field}>
                        <label htmlFor="playlistId">Playlist</label>

                        <select
                            id="playlistId"
                            value={playlistId}
                            disabled={creating || !canCreate}
                            onChange={(event) =>
                                setPlaylistId(event.target.value)
                            }
                        >
                            <option value="">
                                Selecione uma playlist
                            </option>

                            {playlists.map((playlist) => (
                                <option
                                    key={playlist.id}
                                    value={playlist.id}
                                >
                                    {playlist.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className={styles.field}>
                        <label htmlFor="scheduleDate">Data</label>

                        <input
                            id="scheduleDate"
                            type="date"
                            value={date}
                            disabled={creating || !canCreate}
                            onChange={(event) =>
                                setDate(event.target.value)
                            }
                        />
                    </div>

                    <div className={styles.field}>
                        <label htmlFor="startHour">Hora</label>

                        <select
                            id="startHour"
                            value={startHour}
                            disabled={creating || !canCreate}
                            onChange={(event) =>
                                setStartHour(event.target.value)
                            }
                        >
                            {hours.map((hour) => (
                                <option key={hour} value={hour}>
                                    {hour}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className={styles.field}>
                        <label htmlFor="startMinute">Minuto</label>

                        <select
                            id="startMinute"
                            value={startMinute}
                            disabled={creating || !canCreate}
                            onChange={(event) =>
                                setStartMinute(event.target.value)
                            }
                        >
                            {minutes.map((minute) => (
                                <option key={minute} value={minute}>
                                    {minute}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className={styles.repeatSection}>
                        <div className={styles.field}>
                            <label htmlFor="repeatMode">
                                Repetição
                            </label>

                            <select
                                id="repeatMode"
                                value={repeatMode}
                                disabled={creating || !canCreate}
                                onChange={(event) => {
                                    const value =
                                        event.target.value as RepeatMode;

                                    setRepeatMode(value);

                                    if (value === "once") {
                                        setSelectedDays([]);
                                    }
                                }}
                            >
                                <option value="once">
                                    Tocar uma vez
                                </option>

                                <option value="SpecificDaily">
                                    Repetir em dias específicos
                                </option>
                            </select>
                        </div>

                        {repeatMode === "SpecificDaily" ? (
                            <div className={styles.repeatOptions}>
                                {weekdayOptions.map((day) => {
                                    const checked =
                                        selectedDays.includes(day.value);

                                    return (
                                        <label
                                            key={day.value}
                                            className={styles.dayCheckbox}
                                        >
                                            <input
                                                type="checkbox"
                                                value={day.value}
                                                checked={checked}
                                                disabled={creating || !canCreate}
                                                onChange={(event) =>
                                                    changeSelectedDay(
                                                        day.value,
                                                        event.target.checked,
                                                        selectedDays,
                                                        setSelectedDays
                                                    )
                                                }
                                            />

                                            <span>{day.label}</span>
                                        </label>
                                    );
                                })}
                            </div>
                        ) : null}
                    </div>

                    <button
                        type="submit"
                        className={styles.createButton}
                        disabled={creating || loading || !canCreate}
                        title={
                            canCreate
                                ? "Criar agendamento"
                                : "Sem permissão para criar agendamentos"
                        }
                    >
                        {creating
                            ? "Criando..."
                            : "Criar agendamento"}
                    </button>
                </form>
            </section>

            <section className={styles.summaryGrid}>
                <article className={styles.summaryCard}>
                    <span>Total de agendamentos</span>
                    <strong>{schedules.length}</strong>
                </article>

                <article className={styles.summaryCard}>
                    <span>Ativos</span>
                    <strong>{activeSchedules}</strong>
                </article>

                <article className={styles.summaryCard}>
                    <span>Inativos</span>
                    <strong>{inactiveSchedules}</strong>
                </article>
            </section>

            <section className={styles.tableWrapper}>
                {loading && schedules.length === 0 ? (
                    <div className={styles.emptyState}>
                        Carregando programação...
                    </div>
                ) : null}

                {!loading &&
                    schedules.length === 0 &&
                    !error ? (
                    <div className={styles.emptyState}>
                        Nenhum agendamento encontrado.
                    </div>
                ) : null}

                {schedules.length > 0 ? (
                    <table className={styles.table}>
                        <thead>
                            <tr>
                                <th>Playlist</th>
                                <th>Data</th>
                                <th>Início</th>
                                <th>Fim</th>
                                <th>Modo</th>
                                <th>Repetição</th>
                                <th>Status</th>
                                <th>Ativo</th>
                                <th>Ações</th>
                            </tr>
                        </thead>

                        <tbody>
                            {schedules.map((schedule) => {
                                const isUpdating =
                                    updatingId === schedule.id;

                                const isDeleting =
                                    deletingId === schedule.id;

                                return (
                                    <tr key={schedule.id}>
                                        <td>
                                            <span
                                                className={styles.playlistName}
                                            >
                                                {schedule.playlist}
                                            </span>
                                        </td>

                                        <td>{schedule.startDate || "-"}</td>
                                        <td>{schedule.startTime || "-"}</td>
                                        <td>{schedule.endTime || "-"}</td>
                                        <td>{schedule.mode || "-"}</td>

                                        <td>
                                            <span className={styles.repeatText}>
                                                {schedule.repeat || "-"}
                                            </span>
                                        </td>

                                        <td>
                                            <span className={styles.status}>
                                                {schedule.status || "-"}
                                            </span>
                                        </td>

                                        <td>
                                            <span
                                                className={
                                                    schedule.active
                                                        ? styles.active
                                                        : styles.inactive
                                                }
                                            >
                                                {schedule.active
                                                    ? "Ativo"
                                                    : "Inativo"}
                                            </span>
                                        </td>

                                        <td>
                                            <div className={styles.actionGroup}>
                                                <button
                                                    type="button"
                                                    className={`${styles.iconButton} ${schedule.active
                                                        ? styles.toggleActiveButton
                                                        : styles.toggleInactiveButton
                                                        }`}
                                                    disabled={
                                                        actionInProgress ||
                                                        !canEdit
                                                    }
                                                    title={
                                                        !canEdit
                                                            ? "Sem permissão para editar agendamentos"
                                                            : schedule.active
                                                                ? "Desativar agendamento"
                                                                : "Ativar agendamento"
                                                    }
                                                    aria-label={
                                                        !canEdit
                                                            ? "Sem permissão para editar agendamentos"
                                                            : schedule.active
                                                                ? "Desativar agendamento"
                                                                : "Ativar agendamento"
                                                    }
                                                    onClick={() =>
                                                        void toggleSchedule(schedule)
                                                    }
                                                >
                                                    {schedule.active ? (
                                                        <PowerOff size={18} />
                                                    ) : (
                                                        <Power size={18} />
                                                    )}
                                                </button>

                                                <button
                                                    type="button"
                                                    className={`${styles.iconButton} ${styles.editButton}`}
                                                    disabled={
                                                        actionInProgress ||
                                                        !canEdit
                                                    }
                                                    title={
                                                        canEdit
                                                            ? "Editar agendamento"
                                                            : "Sem permissão para editar agendamentos"
                                                    }
                                                    aria-label={
                                                        canEdit
                                                            ? "Editar agendamento"
                                                            : "Sem permissão para editar agendamentos"
                                                    }
                                                    onClick={() =>
                                                        openEditModal(schedule)
                                                    }
                                                >
                                                    <Pencil size={18} />
                                                </button>

                                                <button
                                                    type="button"
                                                    className={`${styles.iconButton} ${styles.deleteButton}`}
                                                    disabled={
                                                        actionInProgress ||
                                                        !canDelete
                                                    }
                                                    title={
                                                        canDelete
                                                            ? "Excluir agendamento"
                                                            : "Sem permissão para excluir agendamentos"
                                                    }
                                                    aria-label={
                                                        canDelete
                                                            ? "Excluir agendamento"
                                                            : "Sem permissão para excluir agendamentos"
                                                    }
                                                    onClick={() => {
                                                        if (!canDelete) {
                                                            setError(
                                                                "Você não possui permissão para excluir agendamentos."
                                                            );
                                                            return;
                                                        }

                                                        setError("");
                                                        setSuccess("");
                                                        setScheduleToDelete(schedule);
                                                    }}
                                                >
                                                    <Trash2 size={18} />
                                                </button>

                                                {isUpdating || isDeleting ? (
                                                    <span aria-live="polite">...</span>
                                                ) : null}
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                ) : null}
            </section>

            {canEdit && editingSchedule ? (
                <div
                    className={styles.modalBackdrop}
                    role="presentation"
                    onMouseDown={(event) => {
                        if (
                            event.target === event.currentTarget &&
                            !savingEdit
                        ) {
                            setEditingSchedule(null);
                        }
                    }}
                >
                    <section
                        className={styles.modal}
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="editScheduleTitle"
                    >
                        <form onSubmit={updateSchedule}>
                            <header className={styles.modalHeader}>
                                <div>
                                    <h2 id="editScheduleTitle">
                                        Editar e confirmar agendamento
                                    </h2>

                                    <p>
                                        Altere os dados da programação e confirme
                                        para salvar no SonicPanel.
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    className={styles.closeButton}
                                    disabled={savingEdit}
                                    title="Fechar"
                                    aria-label="Fechar"
                                    onClick={() =>
                                        setEditingSchedule(null)
                                    }
                                >
                                    <X size={19} />
                                </button>
                            </header>

                            <div className={styles.modalBody}>
                                <div className={styles.modalForm}>
                                    <div
                                        className={`${styles.field} ${styles.modalFullWidth}`}
                                    >
                                        <label htmlFor="editPlaylistId">
                                            Playlist
                                        </label>

                                        <select
                                            id="editPlaylistId"
                                            value={editPlaylistId}
                                            disabled={savingEdit}
                                            onChange={(event) =>
                                                setEditPlaylistId(
                                                    event.target.value
                                                )
                                            }
                                        >
                                            <option value="">
                                                Selecione uma playlist
                                            </option>

                                            {playlists.map((playlist) => (
                                                <option
                                                    key={playlist.id}
                                                    value={playlist.id}
                                                >
                                                    {playlist.name}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className={styles.field}>
                                        <label htmlFor="editScheduleDate">
                                            Data
                                        </label>

                                        <input
                                            id="editScheduleDate"
                                            type="date"
                                            value={editDate}
                                            disabled={savingEdit}
                                            onChange={(event) =>
                                                setEditDate(event.target.value)
                                            }
                                        />
                                    </div>

                                    <div className={styles.field}>
                                        <label htmlFor="editRepeatMode">
                                            Repetição
                                        </label>

                                        <select
                                            id="editRepeatMode"
                                            value={editRepeatMode}
                                            disabled={savingEdit}
                                            onChange={(event) => {
                                                const value =
                                                    event.target
                                                        .value as RepeatMode;

                                                setEditRepeatMode(value);

                                                if (value === "once") {
                                                    setEditSelectedDays([]);
                                                }
                                            }}
                                        >
                                            <option value="once">
                                                Tocar uma vez
                                            </option>

                                            <option value="SpecificDaily">
                                                Repetir em dias específicos
                                            </option>
                                        </select>
                                    </div>

                                    <div className={styles.field}>
                                        <label htmlFor="editStartHour">
                                            Hora
                                        </label>

                                        <select
                                            id="editStartHour"
                                            value={editStartHour}
                                            disabled={savingEdit}
                                            onChange={(event) =>
                                                setEditStartHour(
                                                    event.target.value
                                                )
                                            }
                                        >
                                            {hours.map((hour) => (
                                                <option
                                                    key={hour}
                                                    value={hour}
                                                >
                                                    {hour}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className={styles.field}>
                                        <label htmlFor="editStartMinute">
                                            Minuto
                                        </label>

                                        <select
                                            id="editStartMinute"
                                            value={editStartMinute}
                                            disabled={savingEdit}
                                            onChange={(event) =>
                                                setEditStartMinute(
                                                    event.target.value
                                                )
                                            }
                                        >
                                            {minutes.map((minute) => (
                                                <option
                                                    key={minute}
                                                    value={minute}
                                                >
                                                    {minute}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    {editRepeatMode ===
                                        "SpecificDaily" ? (
                                        <div
                                            className={
                                                styles.modalFullWidth
                                            }
                                        >
                                            <div
                                                className={
                                                    styles.repeatOptions
                                                }
                                            >
                                                {weekdayOptions.map((day) => {
                                                    const checked =
                                                        editSelectedDays.includes(
                                                            day.value
                                                        );

                                                    return (
                                                        <label
                                                            key={day.value}
                                                            className={
                                                                styles.dayCheckbox
                                                            }
                                                        >
                                                            <input
                                                                type="checkbox"
                                                                value={day.value}
                                                                checked={checked}
                                                                disabled={savingEdit}
                                                                onChange={(event) =>
                                                                    changeSelectedDay(
                                                                        day.value,
                                                                        event.target
                                                                            .checked,
                                                                        editSelectedDays,
                                                                        setEditSelectedDays
                                                                    )
                                                                }
                                                            />

                                                            <span>{day.label}</span>
                                                        </label>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    ) : null}
                                </div>
                            </div>

                            <footer className={styles.modalFooter}>
                                <button
                                    type="button"
                                    className={styles.cancelButton}
                                    disabled={savingEdit}
                                    onClick={() =>
                                        setEditingSchedule(null)
                                    }
                                >
                                    Cancelar
                                </button>

                                <button
                                    type="submit"
                                    className={styles.confirmButton}
                                    disabled={savingEdit}
                                >
                                    {savingEdit
                                        ? "Salvando..."
                                        : "Confirmar alterações"}
                                </button>
                            </footer>
                        </form>
                    </section>
                </div>
            ) : null}

            {canDelete && scheduleToDelete ? (
                <div
                    className={styles.modalBackdrop}
                    role="presentation"
                    onMouseDown={(event) => {
                        if (
                            event.target === event.currentTarget &&
                            deletingId === null
                        ) {
                            setScheduleToDelete(null);
                        }
                    }}
                >
                    <section
                        className={`${styles.modal} ${styles.confirmModal}`}
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="deleteScheduleTitle"
                    >
                        <header className={styles.modalHeader}>
                            <div>
                                <h2 id="deleteScheduleTitle">
                                    Confirmar exclusão
                                </h2>

                                <p>
                                    Esta ação removerá o agendamento do
                                    SonicPanel.
                                </p>
                            </div>

                            <button
                                type="button"
                                className={styles.closeButton}
                                disabled={deletingId !== null}
                                title="Fechar"
                                aria-label="Fechar"
                                onClick={() =>
                                    setScheduleToDelete(null)
                                }
                            >
                                <X size={19} />
                            </button>
                        </header>

                        <div className={styles.modalBody}>
                            <p className={styles.confirmText}>
                                Deseja realmente excluir o agendamento da
                                playlist{" "}
                                <span className={styles.confirmPlaylist}>
                                    {scheduleToDelete.playlist}
                                </span>
                                ?
                            </p>

                            <p className={styles.warningText}>
                                Data:{" "}
                                {scheduleToDelete.startDate || "-"} às{" "}
                                {scheduleToDelete.startTime || "-"}.
                                Esta ação não poderá ser desfeita.
                            </p>
                        </div>

                        <footer className={styles.modalFooter}>
                            <button
                                type="button"
                                className={styles.cancelButton}
                                disabled={deletingId !== null}
                                onClick={() =>
                                    setScheduleToDelete(null)
                                }
                            >
                                Cancelar
                            </button>

                            <button
                                type="button"
                                className={styles.dangerButton}
                                disabled={deletingId !== null}
                                onClick={() => void deleteSchedule()}
                            >
                                {deletingId
                                    ? "Excluindo..."
                                    : "Confirmar exclusão"}
                            </button>
                        </footer>
                    </section>
                </div>
            ) : null}
        </>
    );
}
