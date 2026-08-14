// src/app/api/radio/schedules/[id]/route.ts

import { NextResponse } from "next/server";

import { authorizeApi } from "@/lib/api-auth";
import { bridgeFetch } from "@/lib/bridge";

type RouteContext = {
    params: Promise<{
        id: string;
    }>;
};

/* =========================================================
   EDITAR AGENDAMENTO
========================================================= */

export async function PATCH(
    request: Request,
    context: RouteContext,
) {
    const authorization =
        await authorizeApi(
            "canEditRadioSchedules",
        );

    if (!authorization.ok) {
        return NextResponse.json(
            {
                error:
                    authorization.error,
            },
            {
                status:
                    authorization.status,
            },
        );
    }

    try {
        const { id } =
            await context.params;

        const body =
            await request.json();

        const response =
            await bridgeFetch(
                `/api/schedules/${encodeURIComponent(
                    id,
                )}`,
                {
                    method: "PATCH",

                    headers: {
                        "content-type":
                            "application/json",
                    },

                    body:
                        JSON.stringify(body),
                },
            );

        const responseText =
            await response.text();

        let data:
            Record<string, unknown>;

        try {
            data =
                JSON.parse(
                    responseText,
                ) as Record<
                    string,
                    unknown
                >;
        } catch {
            data = {
                error:
                    responseText.trim() ||
                    "Não foi possível editar o agendamento.",
            };
        }

        return NextResponse.json(
            data,
            {
                status:
                    response.status,
            },
        );
    } catch (error) {
        return NextResponse.json(
            {
                error:
                    error instanceof Error
                        ? error.message
                        : "Não foi possível editar o agendamento.",
            },
            {
                status: 502,
            },
        );
    }
}

/* =========================================================
   EXCLUIR AGENDAMENTO
========================================================= */

export async function DELETE(
    _request: Request,
    context: RouteContext,
) {
    const authorization =
        await authorizeApi(
            "canDeleteRadioSchedules",
        );

    if (!authorization.ok) {
        return NextResponse.json(
            {
                error:
                    authorization.error,
            },
            {
                status:
                    authorization.status,
            },
        );
    }

    try {
        const { id } =
            await context.params;

        const response =
            await bridgeFetch(
                `/api/schedules/${encodeURIComponent(
                    id,
                )}`,
                {
                    method: "DELETE",
                },
            );

        const responseText =
            await response.text();

        let data:
            Record<string, unknown>;

        try {
            data =
                JSON.parse(
                    responseText,
                ) as Record<
                    string,
                    unknown
                >;
        } catch {
            data = {
                error:
                    responseText.trim() ||
                    "Não foi possível excluir o agendamento.",
            };
        }

        return NextResponse.json(
            data,
            {
                status:
                    response.status,
            },
        );
    } catch (error) {
        return NextResponse.json(
            {
                error:
                    error instanceof Error
                        ? error.message
                        : "Não foi possível excluir o agendamento.",
            },
            {
                status: 502,
            },
        );
    }
}