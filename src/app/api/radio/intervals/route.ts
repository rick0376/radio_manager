// src/app/api/radio/intervals/route.ts

import { NextResponse } from "next/server";

import { authorizeApi } from "@/lib/api-auth";
import { bridgeFetch } from "@/lib/bridge";

type BridgeResponse = Record<string, unknown>;

async function readBridgeResponse(
    response: Response,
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
                `O Bridge respondeu HTTP ${response.status}.`,
        } satisfies BridgeResponse;
    }
}

/* =========================================================
   LISTAR INTERVALOS
========================================================= */

export async function GET() {
    const authorization =
        await authorizeApi(
            "canViewRadioIntervals",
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
        const response =
            await bridgeFetch(
                "/api/intervals",
                {
                    method: "GET",
                    cache: "no-store",
                },
            );

        const data =
            await readBridgeResponse(
                response,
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
                        : "Não foi possível carregar os intervalos.",
            },
            {
                status: 502,
            },
        );
    }
}

/* =========================================================
   CRIAR INTERVALO
========================================================= */

export async function POST(
    request: Request,
) {
    const authorization =
        await authorizeApi(
            "canCreateRadioIntervals",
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
        const body =
            await request.json();

        const response =
            await bridgeFetch(
                "/api/intervals",
                {
                    method: "POST",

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
                        : "Não foi possível criar o intervalo.",
            },
            {
                status: 502,
            },
        );
    }
}