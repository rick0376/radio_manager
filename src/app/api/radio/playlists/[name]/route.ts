// src/app/api/radio/playlists/[name]/route.ts

import { NextResponse } from "next/server";

import { authorizeApi } from "@/lib/api-auth";
import { bridgeFetch } from "@/lib/bridge";

type RouteProps = {
    params: Promise<{
        name: string;
    }>;
};

/* =========================================================
   EXCLUIR PLAYLIST
========================================================= */

export async function DELETE(
    _request: Request,
    { params }: RouteProps,
) {
    const authorization =
        await authorizeApi(
            "canDeleteRadioPlaylists",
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

    const { name } =
        await params;

    try {
        const path =
            `/api/playlists/${encodeURIComponent(
                name,
            )}`;

        const response =
            await bridgeFetch(
                path,
                {
                    method: "DELETE",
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
                        : "Falha ao excluir playlist.",
            },
            {
                status: 400,
            },
        );
    }
}