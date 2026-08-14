// src/app/api/radio/tracks/route.ts

import { NextResponse } from "next/server";

import { authorizeApi } from "@/lib/api-auth";
import { bridgeFetch } from "@/lib/bridge";

export async function GET(request: Request) {
    const authorization = await authorizeApi(
        "canViewRadioLibrary",
    );

    if (!authorization.ok) {
        return NextResponse.json(
            {
                error: authorization.error,
            },
            {
                status: authorization.status,
            },
        );
    }

    const requestUrl = new URL(request.url);

    const playlist =
        requestUrl.searchParams.get(
            "playlist",
        );

    if (!playlist) {
        return NextResponse.json(
            {
                error:
                    "Playlist obrigatória.",
            },
            {
                status: 400,
            },
        );
    }

    try {
        const path =
            `/api/playlists/${encodeURIComponent(
                playlist,
            )}/tracks`;

        const response =
            await bridgeFetch(path);

        const data =
            await response.json();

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
                        : "Falha ao listar músicas.",
            },
            {
                status: 503,
            },
        );
    }
}