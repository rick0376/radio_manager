// src/app/api/radio/intervals/[id]/route.ts

import { NextResponse } from "next/server";

import { authorizeApi } from "@/lib/api-auth";
import { bridgeFetch } from "@/lib/bridge";

type RouteContext = {
    params: Promise<{
        id: string;
    }>;
};

type BridgeResponse =
    Record<string, unknown>;

async function readBridgeResponse(
    response: Response,
    fallbackMessage: string,
) {
    const responseText =
        await response.text();

    try {
        return JSON.parse(
            responseText,
        ) as BridgeResponse;
    } catch {
        return {
            error:
                responseText.trim() ||
                fallbackMessage,
        };
    }
}

/* =========================================================
   EDITAR INTERVALO
========================================================= */

export async function PATCH(
    request: Request,
    context: RouteContext,
) {
    const authorization =
        await authorizeApi(
            "canEditRadioIntervals",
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
                `/api/intervals/${encodeURIComponent(
                    id,
                )}`,
                {
                    method: "PATCH",

                    headers: {
                        "content-type":
                            "application/json",
                    },

                    body:
                        JSON.stringify(
                            body,
                        ),
                },
            );

        const data =
            await readBridgeResponse(
                response,
                "Não foi possível editar o intervalo.",
            );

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
                        : "Não foi possível editar o intervalo.",
            },
            {
                status: 502,
            },
        );
    }
}

/* =========================================================
   EXCLUIR INTERVALO
========================================================= */

export async function DELETE(
    _request: Request,
    context: RouteContext,
) {
    const authorization =
        await authorizeApi(
            "canDeleteRadioIntervals",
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
                `/api/intervals/${encodeURIComponent(
                    id,
                )}`,
                {
                    method: "DELETE",
                },
            );

        const data =
            await readBridgeResponse(
                response,
                "Não foi possível excluir o intervalo.",
            );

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
                        : "Não foi possível excluir o intervalo.",
            },
            {
                status: 502,
            },
        );
    }
}