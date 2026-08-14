// src/app/api/radio/tracks/[playlist]/[file]/route.ts

import { NextResponse } from "next/server";

import { authorizeApi } from "@/lib/api-auth";
import { bridgeFetch } from "@/lib/bridge";

type RouteContext = {
    params: Promise<{
        playlist: string;
        file: string;
    }>;
};

export async function DELETE(
    _request: Request,
    { params }: RouteContext,
) {
    const authorization =
        await authorizeApi(
            "canDeleteRadioTracks",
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

    const {
        playlist,
        file,
    } = await params;

    try {
        const path =
            `/api/playlists/${encodeURIComponent(
                playlist,
            )}/tracks/${encodeURIComponent(
                file,
            )}`;

        const response =
            await bridgeFetch(
                path,
                {
                    method:
                        "DELETE",
                },
            );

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
                        : "Falha ao excluir música.",
            },
            {
                status: 400,
            },
        );
    }
}