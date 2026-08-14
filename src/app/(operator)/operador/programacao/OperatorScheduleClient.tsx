// src/app/(operator)/operador/programacao/OperatorScheduleClient.tsx

"use client";

import {
    AlertTriangle,
    CalendarClock,
    CheckCircle2,
    Clock3,
    Pencil,
    Plus,
    Power,
    PowerOff,
    RefreshCw,
    Trash2,
    X,
    XCircle,
} from "lucide-react";

import {
    type FormEvent,
    useCallback,
    useEffect,
    useMemo,
    useState,
} from "react";

import styles from "./styles.module.scss";

type DayValue =
    | "Mon"
    | "Tue"
    | "Wed"
    | "Thu"
    | "Fri"
    | "Sat"
    | "Sun";

type RepeatMode =
    | "once"
    | "SpecificDaily";

type Playlist = {
    id: string;
    name: string;
};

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

type SchedulesResponse = {
    schedules?: Schedule[];
    playlists?: Playlist[];
    error?: string;
};

type ActionResponse = {
    ok?: boolean;
    active?: boolean;
    error?: string;
};

type OperatorScheduleClientProps = {
    canCreate: boolean;
    canEdit: boolean;
    canDelete: boolean;
};

const weekdays: Array<{
    value: DayValue;
    label: string;
    short: string;
}> = [
        {
            value: "Mon",
            label: "Segunda",
            short: "Seg",
        },
        {
            value: "Tue",
            label: "Terça",
            short: "Ter",
        },
        {
            value: "Wed",
            label: "Quarta",
            short: "Qua",
        },
        {
            value: "Thu",
            label: "Quinta",
            short: "Qui",
        },
        {
            value: "Fri",
            label: "Sexta",
            short: "Sex",
        },
        {
            value: "Sat",
            label: "Sábado",
            short: "Sáb",
        },
        {
            value: "Sun",
            label: "Domingo",
            short: "Dom",
        },
    ];

const months:
    Record<string, string> = {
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

function normalizePlaylistName(
    value: string,
) {
    return value
        .replace(
            /\s+\(Ativo\)$/i,
            "",
        )
        .trim();
}

function parseDate(
    value: string,
) {
    const match =
        value.match(
            /^(\d{1,2})\/([A-Za-z]+)\/(\d{4})$/,
        );

    if (!match) {
        return "";
    }

    const [
        ,
        day,
        monthName,
        year,
    ] = match;

    const month =
        months[monthName];

    if (!month) {
        return "";
    }

    return `${year}-${month}-${day.padStart(
        2,
        "0",
    )}`;
}

function parseRepeat(
    value: string,
): RepeatMode {
    return value.includes(
        "Dias Específicos",
    )
        ? "SpecificDaily"
        : "once";
}

function parseDays(
    value: string,
): DayValue[] {
    if (
        !value.includes(
            "Dias Específicos",
        )
    ) {
        return [];
    }

    return weekdays
        .filter((day) =>
            value.includes(
                day.short,
            ),
        )
        .map(
            (day) =>
                day.value,
        );
}

async function readResponse(
    response: Response,
) {
    const text =
        await response.text();

    try {
        return JSON.parse(
            text,
        ) as ActionResponse;
    } catch {
        return {
            error:
                text.trim() ||
                "Não foi possível concluir a operação.",
        };
    }
}

export default function OperatorScheduleClient({
    canCreate,
    canEdit,
    canDelete,
}: OperatorScheduleClientProps) {
    const [
        schedules,
        setSchedules,
    ] =
        useState<Schedule[]>([]);

    const [
        playlists,
        setPlaylists,
    ] =
        useState<Playlist[]>([]);

    const [
        loading,
        setLoading,
    ] =
        useState(true);

    const [
        creating,
        setCreating,
    ] =
        useState(false);

    const [
        busyId,
        setBusyId,
    ] =
        useState<string | null>(
            null,
        );

    const [
        error,
        setError,
    ] =
        useState("");

    const [
        success,
        setSuccess,
    ] =
        useState("");

    /* =========================================================
       NOVO HORÁRIO
    ========================================================= */

    const [
        playlistId,
        setPlaylistId,
    ] =
        useState("");

    const [
        date,
        setDate,
    ] =
        useState("");

    const [
        time,
        setTime,
    ] =
        useState("08:00");

    const [
        repeatMode,
        setRepeatMode,
    ] =
        useState<RepeatMode>(
            "once",
        );

    const [
        selectedDays,
        setSelectedDays,
    ] =
        useState<DayValue[]>([]);

    /* =========================================================
       EDIÇÃO
    ========================================================= */

    const [
        editing,
        setEditing,
    ] =
        useState<Schedule | null>(
            null,
        );

    const [
        editPlaylistId,
        setEditPlaylistId,
    ] =
        useState("");

    const [
        editDate,
        setEditDate,
    ] =
        useState("");

    const [
        editTime,
        setEditTime,
    ] =
        useState("08:00");

    const [
        editRepeatMode,
        setEditRepeatMode,
    ] =
        useState<RepeatMode>(
            "once",
        );

    const [
        editDays,
        setEditDays,
    ] =
        useState<DayValue[]>([]);

    /* =========================================================
       EXCLUSÃO
    ========================================================= */

    const [
        deleting,
        setDeleting,
    ] =
        useState<Schedule | null>(
            null,
        );

    /* =========================================================
       CARREGAR
    ========================================================= */

    const load =
        useCallback(
            async () => {
                setLoading(true);
                setError("");

                try {
                    const response =
                        await fetch(
                            "/api/radio/schedules",
                            {
                                method:
                                    "GET",
                                cache:
                                    "no-store",
                            },
                        );

                    const data =
                        (await response.json()) as SchedulesResponse;

                    if (
                        !response.ok
                    ) {
                        throw new Error(
                            data.error ||
                            "Não foi possível carregar a programação.",
                        );
                    }

                    setSchedules(
                        data.schedules ||
                        [],
                    );

                    setPlaylists(
                        data.playlists ||
                        [],
                    );
                } catch (
                requestError
                ) {
                    setError(
                        requestError instanceof
                            Error
                            ? requestError.message
                            : "Não foi possível carregar a programação.",
                    );
                } finally {
                    setLoading(
                        false,
                    );
                }
            },
            [],
        );

    useEffect(() => {
        void load();
    }, [load]);

    /* =========================================================
       RESUMO
    ========================================================= */

    const activeCount =
        useMemo(
            () =>
                schedules.filter(
                    (
                        schedule,
                    ) =>
                        schedule.active,
                ).length,
            [schedules],
        );

    /* =========================================================
       DIAS
    ========================================================= */

    function toggleDay(
        day: DayValue,
        checked: boolean,
        current: DayValue[],
        setter: React.Dispatch<
            React.SetStateAction<
                DayValue[]
            >
        >,
    ) {
        if (checked) {
            setter(
                current.includes(
                    day,
                )
                    ? current
                    : [
                        ...current,
                        day,
                    ],
            );

            return;
        }

        setter(
            current.filter(
                (item) =>
                    item !== day,
            ),
        );
    }

    /* =========================================================
       CRIAR
    ========================================================= */

    async function createSchedule(
        event: FormEvent<HTMLFormElement>,
    ) {
        event.preventDefault();

        if (!canCreate) {
            return;
        }

        if (!playlistId) {
            setError(
                "Escolha uma playlist.",
            );
            return;
        }

        if (!date) {
            setError(
                "Escolha a data.",
            );
            return;
        }

        if (
            repeatMode ===
            "SpecificDaily" &&
            selectedDays.length ===
            0
        ) {
            setError(
                "Escolha pelo menos um dia da semana.",
            );
            return;
        }

        const [
            startHour,
            startMinute,
        ] =
            time.split(":");

        setCreating(true);
        setError("");
        setSuccess("");

        try {
            const response =
                await fetch(
                    "/api/radio/schedules",
                    {
                        method:
                            "POST",

                        headers: {
                            "content-type":
                                "application/json",
                        },

                        body:
                            JSON.stringify(
                                {
                                    playlistId,
                                    date,
                                    startHour,
                                    startMinute,
                                    repeatMode,
                                    days:
                                        repeatMode ===
                                            "SpecificDaily"
                                            ? selectedDays
                                            : [],
                                },
                            ),
                    },
                );

            const data =
                await readResponse(
                    response,
                );

            if (!response.ok) {
                throw new Error(
                    data.error ||
                    "Não foi possível criar o horário.",
                );
            }

            setPlaylistId("");
            setDate("");
            setTime("08:00");
            setRepeatMode(
                "once",
            );
            setSelectedDays([]);

            setSuccess(
                "Horário criado com sucesso!",
            );

            await load();
        } catch (
        requestError
        ) {
            setError(
                requestError instanceof
                    Error
                    ? requestError.message
                    : "Não foi possível criar o horário.",
            );
        } finally {
            setCreating(false);
        }
    }

    /* =========================================================
       ATIVAR / DESATIVAR
    ========================================================= */

    async function toggleSchedule(
        schedule: Schedule,
    ) {
        if (!canEdit) {
            return;
        }

        setBusyId(
            schedule.id,
        );

        setError("");
        setSuccess("");

        try {
            const response =
                await fetch(
                    `/api/radio/schedules/${encodeURIComponent(
                        schedule.id,
                    )}/toggle`,
                    {
                        method:
                            "POST",

                        headers: {
                            "content-type":
                                "application/json",
                        },

                        body:
                            JSON.stringify(
                                {
                                    active:
                                        !schedule.active,
                                },
                            ),
                    },
                );

            const data =
                await readResponse(
                    response,
                );

            if (!response.ok) {
                throw new Error(
                    data.error ||
                    "Não foi possível alterar o horário.",
                );
            }

            setSchedules(
                (current) =>
                    current.map(
                        (
                            item,
                        ) =>
                            item.id ===
                                schedule.id
                                ? {
                                    ...item,
                                    active:
                                        typeof data.active ===
                                            "boolean"
                                            ? data.active
                                            : !schedule.active,
                                }
                                : item,
                    ),
            );

            setSuccess(
                schedule.active
                    ? "Horário desativado."
                    : "Horário ativado.",
            );
        } catch (
        requestError
        ) {
            setError(
                requestError instanceof
                    Error
                    ? requestError.message
                    : "Não foi possível alterar o horário.",
            );
        } finally {
            setBusyId(null);
        }
    }

    /* =========================================================
       ABRIR EDIÇÃO
    ========================================================= */

    function openEdit(
        schedule: Schedule,
    ) {
        if (!canEdit) {
            return;
        }

        const normalized =
            normalizePlaylistName(
                schedule.playlist,
            );

        const playlist =
            playlists.find(
                (item) =>
                    normalizePlaylistName(
                        item.name,
                    ) ===
                    normalized,
            );

        setEditPlaylistId(
            playlist?.id || "",
        );

        setEditDate(
            parseDate(
                schedule.startDate,
            ),
        );

        setEditTime(
            schedule.startTime ||
            "08:00",
        );

        setEditRepeatMode(
            parseRepeat(
                schedule.repeat,
            ),
        );

        setEditDays(
            parseDays(
                schedule.repeat,
            ),
        );

        setEditing(schedule);
        setError("");
        setSuccess("");
    }

    /* =========================================================
       SALVAR EDIÇÃO
    ========================================================= */

    async function saveEdit(
        event: FormEvent<HTMLFormElement>,
    ) {
        event.preventDefault();

        if (
            !editing ||
            !canEdit
        ) {
            return;
        }

        if (!editPlaylistId) {
            setError(
                "Escolha uma playlist.",
            );
            return;
        }

        if (!editDate) {
            setError(
                "Escolha a data.",
            );
            return;
        }

        if (
            editRepeatMode ===
            "SpecificDaily" &&
            editDays.length === 0
        ) {
            setError(
                "Escolha pelo menos um dia da semana.",
            );
            return;
        }

        const [
            startHour,
            startMinute,
        ] =
            editTime.split(":");

        setBusyId(editing.id);
        setError("");
        setSuccess("");

        try {
            const response =
                await fetch(
                    `/api/radio/schedules/${encodeURIComponent(
                        editing.id,
                    )}`,
                    {
                        method:
                            "PATCH",

                        headers: {
                            "content-type":
                                "application/json",
                        },

                        body:
                            JSON.stringify(
                                {
                                    playlistId:
                                        editPlaylistId,

                                    date:
                                        editDate,

                                    startHour,
                                    startMinute,

                                    repeatMode:
                                        editRepeatMode,

                                    days:
                                        editRepeatMode ===
                                            "SpecificDaily"
                                            ? editDays
                                            : [],
                                },
                            ),
                    },
                );

            const data =
                await readResponse(
                    response,
                );

            if (!response.ok) {
                throw new Error(
                    data.error ||
                    "Não foi possível salvar as alterações.",
                );
            }

            setEditing(null);

            setSuccess(
                "Horário alterado com sucesso!",
            );

            await load();
        } catch (
        requestError
        ) {
            setError(
                requestError instanceof
                    Error
                    ? requestError.message
                    : "Não foi possível salvar as alterações.",
            );
        } finally {
            setBusyId(null);
        }
    }

    /* =========================================================
       EXCLUIR
    ========================================================= */

    async function confirmDelete() {
        if (
            !deleting ||
            !canDelete
        ) {
            return;
        }

        setBusyId(
            deleting.id,
        );

        setError("");
        setSuccess("");

        try {
            const response =
                await fetch(
                    `/api/radio/schedules/${encodeURIComponent(
                        deleting.id,
                    )}`,
                    {
                        method:
                            "DELETE",
                    },
                );

            const data =
                await readResponse(
                    response,
                );

            if (!response.ok) {
                throw new Error(
                    data.error ||
                    "Não foi possível excluir o horário.",
                );
            }

            setDeleting(null);

            setSuccess(
                "Horário excluído com sucesso.",
            );

            await load();
        } catch (
        requestError
        ) {
            setError(
                requestError instanceof
                    Error
                    ? requestError.message
                    : "Não foi possível excluir o horário.",
            );
        } finally {
            setBusyId(null);
        }
    }

    return (
        <div className={styles.page}>
            <header
                className={
                    styles.header
                }
            >
                <div
                    className={
                        styles.headerIcon
                    }
                >
                    <CalendarClock
                        size={29}
                    />
                </div>

                <div
                    className={
                        styles.headerText
                    }
                >
                    <span
                        className={
                            styles.eyebrow
                        }
                    >
                        PROGRAMAÇÃO
                    </span>

                    <h1>
                        Horários da rádio
                    </h1>

                    <p>
                        Veja e organize quando cada playlist deve tocar.
                    </p>
                </div>

                <button
                    type="button"
                    className={
                        styles.refreshButton
                    }
                    disabled={
                        loading ||
                        busyId !== null
                    }
                    onClick={() =>
                        void load()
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
            </header>

            {error && (
                <div
                    className={
                        styles.error
                    }
                >
                    <XCircle
                        size={20}
                    />

                    {error}
                </div>
            )}

            {success && (
                <div
                    className={
                        styles.success
                    }
                >
                    <CheckCircle2
                        size={20}
                    />

                    {success}
                </div>
            )}

            {canCreate && (
                <section
                    className={
                        styles.createCard
                    }
                >
                    <div
                        className={
                            styles.sectionTitle
                        }
                    >
                        <div
                            className={
                                styles.number
                            }
                        >
                            1
                        </div>

                        <div>
                            <h2>
                                Adicionar horário
                            </h2>

                            <p>
                                Escolha a playlist, o dia e a hora.
                            </p>
                        </div>
                    </div>

                    <form
                        className={
                            styles.form
                        }
                        onSubmit={
                            createSchedule
                        }
                    >
                        <div
                            className={
                                styles.field
                            }
                        >
                            <label>
                                Playlist
                            </label>

                            <select
                                value={
                                    playlistId
                                }
                                disabled={
                                    creating
                                }
                                onChange={(
                                    event,
                                ) =>
                                    setPlaylistId(
                                        event
                                            .target
                                            .value,
                                    )
                                }
                            >
                                <option value="">
                                    Escolha uma playlist
                                </option>

                                {playlists.map(
                                    (
                                        playlist,
                                    ) => (
                                        <option
                                            key={
                                                playlist.id
                                            }
                                            value={
                                                playlist.id
                                            }
                                        >
                                            {
                                                playlist.name
                                            }
                                        </option>
                                    ),
                                )}
                            </select>
                        </div>

                        <div
                            className={
                                styles.field
                            }
                        >
                            <label>
                                Data
                            </label>

                            <input
                                type="date"
                                value={
                                    date
                                }
                                disabled={
                                    creating
                                }
                                onChange={(
                                    event,
                                ) =>
                                    setDate(
                                        event
                                            .target
                                            .value,
                                    )
                                }
                            />
                        </div>

                        <div
                            className={
                                styles.field
                            }
                        >
                            <label>
                                Horário
                            </label>

                            <input
                                type="time"
                                value={
                                    time
                                }
                                disabled={
                                    creating
                                }
                                onChange={(
                                    event,
                                ) =>
                                    setTime(
                                        event
                                            .target
                                            .value,
                                    )
                                }
                            />
                        </div>

                        <div
                            className={
                                styles.field
                            }
                        >
                            <label>
                                Repetição
                            </label>

                            <select
                                value={
                                    repeatMode
                                }
                                disabled={
                                    creating
                                }
                                onChange={(
                                    event,
                                ) => {
                                    const value =
                                        event
                                            .target
                                            .value as RepeatMode;

                                    setRepeatMode(
                                        value,
                                    );

                                    if (
                                        value ===
                                        "once"
                                    ) {
                                        setSelectedDays(
                                            [],
                                        );
                                    }
                                }}
                            >
                                <option value="once">
                                    Tocar uma vez
                                </option>

                                <option value="SpecificDaily">
                                    Repetir em dias da semana
                                </option>
                            </select>
                        </div>

                        {repeatMode ===
                            "SpecificDaily" && (
                                <div
                                    className={
                                        styles.days
                                    }
                                >
                                    {weekdays.map(
                                        (
                                            day,
                                        ) => (
                                            <label
                                                key={
                                                    day.value
                                                }
                                                className={
                                                    styles.day
                                                }
                                            >
                                                <input
                                                    type="checkbox"
                                                    checked={selectedDays.includes(
                                                        day.value,
                                                    )}
                                                    onChange={(
                                                        event,
                                                    ) =>
                                                        toggleDay(
                                                            day.value,
                                                            event
                                                                .target
                                                                .checked,
                                                            selectedDays,
                                                            setSelectedDays,
                                                        )
                                                    }
                                                />

                                                <span>
                                                    {
                                                        day.label
                                                    }
                                                </span>
                                            </label>
                                        ),
                                    )}
                                </div>
                            )}

                        <button
                            type="submit"
                            className={
                                styles.createButton
                            }
                            disabled={
                                creating
                            }
                        >
                            {creating ? (
                                <RefreshCw
                                    size={
                                        19
                                    }
                                    className={
                                        styles.spin
                                    }
                                />
                            ) : (
                                <Plus
                                    size={
                                        20
                                    }
                                />
                            )}

                            {creating
                                ? "Salvando..."
                                : "Adicionar horário"}
                        </button>
                    </form>
                </section>
            )}

            <section
                className={
                    styles.scheduleSection
                }
            >
                <div
                    className={
                        styles.scheduleHeader
                    }
                >
                    <div
                        className={
                            styles.sectionTitle
                        }
                    >
                        <div
                            className={
                                styles.number
                            }
                        >
                            {canCreate
                                ? "2"
                                : "1"}
                        </div>

                        <div>
                            <h2>
                                Programação atual
                            </h2>

                            <p>
                                Horários cadastrados na rádio.
                            </p>
                        </div>
                    </div>

                    <div
                        className={
                            styles.stats
                        }
                    >
                        <span>
                            {
                                schedules.length
                            }{" "}
                            horários
                        </span>

                        <span>
                            {
                                activeCount
                            }{" "}
                            ativos
                        </span>
                    </div>
                </div>

                {loading &&
                    schedules.length ===
                    0 ? (
                    <div
                        className={
                            styles.empty
                        }
                    >
                        <RefreshCw
                            size={31}
                            className={
                                styles.spin
                            }
                        />

                        <strong>
                            Carregando programação...
                        </strong>
                    </div>
                ) : schedules.length ===
                    0 ? (
                    <div
                        className={
                            styles.empty
                        }
                    >
                        <CalendarClock
                            size={36}
                        />

                        <strong>
                            Nenhum horário cadastrado
                        </strong>
                    </div>
                ) : (
                    <div
                        className={
                            styles.scheduleList
                        }
                    >
                        {schedules.map(
                            (
                                schedule,
                            ) => (
                                <article
                                    key={
                                        schedule.id
                                    }
                                    className={
                                        styles.scheduleCard
                                    }
                                >
                                    <div
                                        className={
                                            styles.scheduleMain
                                        }
                                    >
                                        <div
                                            className={
                                                styles.clockIcon
                                            }
                                        >
                                            <Clock3
                                                size={
                                                    23
                                                }
                                            />
                                        </div>

                                        <div
                                            className={
                                                styles.scheduleInfo
                                            }
                                        >
                                            <div
                                                className={
                                                    styles.scheduleTop
                                                }
                                            >
                                                <h3>
                                                    {
                                                        schedule.playlist
                                                    }
                                                </h3>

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
                                            </div>

                                            <div
                                                className={
                                                    styles.scheduleDetails
                                                }
                                            >
                                                <span>
                                                    <CalendarClock
                                                        size={
                                                            15
                                                        }
                                                    />

                                                    {schedule.startDate ||
                                                        "-"}
                                                </span>

                                                <span>
                                                    <Clock3
                                                        size={
                                                            15
                                                        }
                                                    />

                                                    {schedule.startTime ||
                                                        "-"}
                                                </span>
                                            </div>

                                            <span
                                                className={
                                                    styles.repeat
                                                }
                                            >
                                                {schedule.repeat ||
                                                    "Tocar uma vez"}
                                            </span>
                                        </div>
                                    </div>

                                    {(canEdit ||
                                        canDelete) && (
                                            <div
                                                className={
                                                    styles.actions
                                                }
                                            >
                                                {canEdit && (
                                                    <>
                                                        <button
                                                            type="button"
                                                            className={
                                                                styles.editButton
                                                            }
                                                            disabled={
                                                                busyId !==
                                                                null
                                                            }
                                                            onClick={() =>
                                                                openEdit(
                                                                    schedule,
                                                                )
                                                            }
                                                        >
                                                            <Pencil
                                                                size={
                                                                    17
                                                                }
                                                            />

                                                            Alterar
                                                        </button>

                                                        <button
                                                            type="button"
                                                            className={
                                                                schedule.active
                                                                    ? styles.deactivateButton
                                                                    : styles.activateButton
                                                            }
                                                            disabled={
                                                                busyId !== null
                                                            }
                                                            onClick={() =>
                                                                void toggleSchedule(
                                                                    schedule,
                                                                )
                                                            }
                                                        >
                                                            {schedule.active ? (
                                                                <PowerOff size={17} />
                                                            ) : (
                                                                <Power size={17} />
                                                            )}

                                                            {schedule.active
                                                                ? "Desativar"
                                                                : "Ativar"}
                                                        </button>
                                                    </>
                                                )}

                                                {canDelete && (
                                                    <button
                                                        type="button"
                                                        className={
                                                            styles.deleteButton
                                                        }
                                                        disabled={
                                                            busyId !==
                                                            null
                                                        }
                                                        onClick={() =>
                                                            setDeleting(
                                                                schedule,
                                                            )
                                                        }
                                                    >
                                                        <Trash2
                                                            size={
                                                                17
                                                            }
                                                        />

                                                        Excluir
                                                    </button>
                                                )}
                                            </div>
                                        )}
                                </article>
                            ),
                        )}
                    </div>
                )}
            </section>

            {editing && (
                <div
                    className={
                        styles.modalBackdrop
                    }
                >
                    <section
                        className={
                            styles.modal
                        }
                    >
                        <button
                            type="button"
                            className={
                                styles.close
                            }
                            onClick={() =>
                                setEditing(
                                    null,
                                )
                            }
                            disabled={
                                busyId !== null
                            }
                        >
                            <X
                                size={19}
                            />
                        </button>

                        <span
                            className={
                                styles.modalEyebrow
                            }
                        >
                            ALTERAR HORÁRIO
                        </span>

                        <h2>
                            {editing.playlist}
                        </h2>

                        <p>
                            Faça as alterações e clique em salvar.
                        </p>

                        <form
                            className={
                                styles.modalForm
                            }
                            onSubmit={
                                saveEdit
                            }
                        >
                            <div
                                className={
                                    styles.field
                                }
                            >
                                <label>
                                    Playlist
                                </label>

                                <select
                                    value={
                                        editPlaylistId
                                    }
                                    onChange={(
                                        event,
                                    ) =>
                                        setEditPlaylistId(
                                            event
                                                .target
                                                .value,
                                        )
                                    }
                                >
                                    <option value="">
                                        Escolha uma playlist
                                    </option>

                                    {playlists.map(
                                        (
                                            playlist,
                                        ) => (
                                            <option
                                                key={
                                                    playlist.id
                                                }
                                                value={
                                                    playlist.id
                                                }
                                            >
                                                {
                                                    playlist.name
                                                }
                                            </option>
                                        ),
                                    )}
                                </select>
                            </div>

                            <div
                                className={
                                    styles.field
                                }
                            >
                                <label>
                                    Data
                                </label>

                                <input
                                    type="date"
                                    value={
                                        editDate
                                    }
                                    onChange={(
                                        event,
                                    ) =>
                                        setEditDate(
                                            event
                                                .target
                                                .value,
                                        )
                                    }
                                />
                            </div>

                            <div
                                className={
                                    styles.field
                                }
                            >
                                <label>
                                    Horário
                                </label>

                                <input
                                    type="time"
                                    value={
                                        editTime
                                    }
                                    onChange={(
                                        event,
                                    ) =>
                                        setEditTime(
                                            event
                                                .target
                                                .value,
                                        )
                                    }
                                />
                            </div>

                            <div
                                className={
                                    styles.field
                                }
                            >
                                <label>
                                    Repetição
                                </label>

                                <select
                                    value={
                                        editRepeatMode
                                    }
                                    onChange={(
                                        event,
                                    ) => {
                                        const value =
                                            event
                                                .target
                                                .value as RepeatMode;

                                        setEditRepeatMode(
                                            value,
                                        );

                                        if (
                                            value ===
                                            "once"
                                        ) {
                                            setEditDays(
                                                [],
                                            );
                                        }
                                    }}
                                >
                                    <option value="once">
                                        Tocar uma vez
                                    </option>

                                    <option value="SpecificDaily">
                                        Repetir em dias da semana
                                    </option>
                                </select>
                            </div>

                            {editRepeatMode ===
                                "SpecificDaily" && (
                                    <div
                                        className={
                                            styles.days
                                        }
                                    >
                                        {weekdays.map(
                                            (
                                                day,
                                            ) => (
                                                <label
                                                    key={
                                                        day.value
                                                    }
                                                    className={
                                                        styles.day
                                                    }
                                                >
                                                    <input
                                                        type="checkbox"
                                                        checked={editDays.includes(
                                                            day.value,
                                                        )}
                                                        onChange={(
                                                            event,
                                                        ) =>
                                                            toggleDay(
                                                                day.value,
                                                                event
                                                                    .target
                                                                    .checked,
                                                                editDays,
                                                                setEditDays,
                                                            )
                                                        }
                                                    />

                                                    <span>
                                                        {
                                                            day.label
                                                        }
                                                    </span>
                                                </label>
                                            ),
                                        )}
                                    </div>
                                )}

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
                                    onClick={() =>
                                        setEditing(
                                            null,
                                        )
                                    }
                                >
                                    Cancelar
                                </button>

                                <button
                                    type="submit"
                                    className={
                                        styles.saveButton
                                    }
                                    disabled={
                                        busyId !==
                                        null
                                    }
                                >
                                    Salvar alterações
                                </button>
                            </div>
                        </form>
                    </section>
                </div>
            )}

            {deleting && (
                <div
                    className={
                        styles.modalBackdrop
                    }
                >
                    <section
                        className={`${styles.modal} ${styles.deleteModal}`}
                    >
                        <div
                            className={
                                styles.warningIcon
                            }
                        >
                            <AlertTriangle
                                size={28}
                            />
                        </div>

                        <h2>
                            Excluir este horário?
                        </h2>

                        <p>
                            Playlist{" "}
                            <strong>
                                {
                                    deleting.playlist
                                }
                            </strong>
                            , dia{" "}
                            <strong>
                                {
                                    deleting.startDate
                                }
                            </strong>{" "}
                            às{" "}
                            <strong>
                                {
                                    deleting.startTime
                                }
                            </strong>
                            .
                        </p>

                        <p
                            className={
                                styles.warning
                            }
                        >
                            Esta ação não poderá ser desfeita.
                        </p>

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
                                onClick={() =>
                                    setDeleting(
                                        null,
                                    )
                                }
                                disabled={
                                    busyId !== null
                                }
                            >
                                Cancelar
                            </button>

                            <button
                                type="button"
                                className={
                                    styles.confirmDelete
                                }
                                onClick={() =>
                                    void confirmDelete()
                                }
                                disabled={
                                    busyId !== null
                                }
                            >
                                <Trash2
                                    size={17}
                                />

                                Excluir horário
                            </button>
                        </div>
                    </section>
                </div>
            )}
        </div>
    );
}