// src/app/api/radio/audit/route.ts

import { NextResponse } from "next/server";

import { authorizeApi } from "@/lib/api-auth";
import { bridgeFetch } from "@/lib/bridge";

type AuditResponse =
    Record<string, unknown>;

export const dynamic =
    "force-dynamic";

/* =========================================================
   CONVERTE RESPOSTA DO BRIDGE
========================================================= */

async function readBridgeResponse(
    response: Response,
    fallbackMessage: string,
) {
    const responseText =
        await response.text();

    let data: AuditResponse;

    try {
        data =
            JSON.parse(
                responseText,
            ) as AuditResponse;
    } catch {
        data = {
            error:
                responseText.trim() ||
                fallbackMessage,
        };
    }

    return data;
}

/* =========================================================
   GET - CONSULTAR HISTÓRICO
========================================================= */

export async function GET(
    request: Request,
) {
    const authorization =
        await authorizeApi(
            "canViewRadioAudit",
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
        const requestUrl =
            new URL(request.url);

        const limit =
            requestUrl.searchParams.get(
                "limit",
            ) || "100";

        const date =
            requestUrl.searchParams
                .get("date")
                ?.trim() || "";

        const params =
            new URLSearchParams();

        params.set(
            "limit",
            limit,
        );

        if (date) {
            params.set(
                "date",
                date,
            );
        }

        const response =
            await bridgeFetch(
                `/api/audit?${params.toString()}`,
                {
                    method: "GET",
                    cache: "no-store",
                },
            );

        const data =
            await readBridgeResponse(
                response,
                "Não foi possível consultar o histórico.",
            );

        return NextResponse.json(
            data,
            {
                status:
                    response.status,

                headers: {
                    "Cache-Control":
                        "no-store",
                },
            },
        );
    } catch (error) {
        return NextResponse.json(
            {
                error:
                    error instanceof Error
                        ? error.message
                        : "Não foi possível consultar o histórico.",
            },
            {
                status: 502,
            },
        );
    }
}

/* =========================================================
   DELETE - LIMPAR HISTÓRICO
========================================================= */

export async function DELETE() {
    const authorization =
        await authorizeApi(
            "canClearRadioAudit",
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
                "/api/audit",
                {
                    method: "DELETE",
                    cache: "no-store",
                },
            );

        const data =
            await readBridgeResponse(
                response,
                "Não foi possível limpar o histórico.",
            );

        return NextResponse.json(
            data,
            {
                status:
                    response.status,

                headers: {
                    "Cache-Control":
                        "no-store",
                },
            },
        );
    } catch (error) {
        return NextResponse.json(
            {
                error:
                    error instanceof Error
                        ? error.message
                        : "Não foi possível limpar o histórico.",
            },
            {
                status: 502,
            },
        );
    }
}