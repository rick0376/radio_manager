// src/app/api/radio/intervals/[id]/toggle/route.ts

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

/* =========================================================
   ATIVAR / DESATIVAR INTERVALO
========================================================= */

export async function POST(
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
                )}/toggle`,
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

        const responseText =
            await response.text();

        let data:
            BridgeResponse;

        try {
            data =
                JSON.parse(
                    responseText,
                ) as BridgeResponse;
        } catch {
            data = {
                error:
                    responseText.trim() ||
                    "Não foi possível alterar o status do intervalo.",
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
                        : "Não foi possível alterar o status do intervalo.",
            },
            {
                status: 502,
            },
        );
    }
}