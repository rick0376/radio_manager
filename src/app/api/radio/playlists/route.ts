// src/app/api/radio/playlists/route.ts

import { NextResponse } from "next/server";
import { z } from "zod";

import { authorizeApi } from "@/lib/api-auth";
import { bridgeFetch } from "@/lib/bridge";

/* =========================================================
   LISTAR PLAYLISTS
========================================================= */

export async function GET() {
    /*
     * Esta rota é usada por:
     *
     * - Playlists
     * - Biblioteca
     *
     * Portanto basta possuir UMA
     * das duas permissões.
     */
    const authorization =
        await authorizeApi([
            "canViewRadioPlaylists",
            "canViewRadioLibrary",
        ]);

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
                "/api/playlists",
            );

        return NextResponse.json(
            await response.json(),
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
                        : "Falha na integração.",
            },
            {
                status: 503,
            },
        );
    }
}

/* =========================================================
   CRIAR PLAYLIST
========================================================= */

export async function POST(
    request: Request,
) {
    const authorization =
        await authorizeApi(
            "canCreateRadioPlaylists",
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
        const { name } =
            z.object({
                name: z
                    .string()
                    .trim()
                    .min(1)
                    .max(100),
            }).parse(
                await request.json(),
            );

        const response =
            await bridgeFetch(
                "/api/playlists",
                {
                    method: "POST",

                    headers: {
                        "Content-Type":
                            "application/json",
                    },

                    body:
                        JSON.stringify({
                            name,
                        }),
                },
            );

        return NextResponse.json(
            await response.json(),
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
                        : "Falha ao criar playlist.",
            },
            {
                status: 400,
            },
        );
    }
}