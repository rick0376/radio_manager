// src/app/api/radio/upload-ticket/route.ts

import { NextResponse } from "next/server";
import { z } from "zod";

import { authorizeApi } from "@/lib/api-auth";
import { bridgeFetch } from "@/lib/bridge";

const uploadTicketSchema =
    z.object({
        playlist: z
            .string()
            .trim()
            .min(1),
    });

export async function POST(
    request: Request,
) {
    const authorization =
        await authorizeApi(
            "canUploadRadioTracks",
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
        const { playlist } =
            uploadTicketSchema.parse(
                await request.json(),
            );

        const response =
            await bridgeFetch(
                "/api/upload-tickets",
                {
                    method: "POST",

                    headers: {
                        "Content-Type":
                            "application/json",
                    },

                    body:
                        JSON.stringify({
                            playlist,
                            userId:
                                authorization
                                    .user
                                    .id,
                        }),
                },
            );

        const data =
            await response.json();

        const bridgeUrl =
            (
                process.env
                    .RADIO_BRIDGE_URL ||
                ""
            ).replace(/\/$/, "");

        return NextResponse.json(
            {
                ...data,

                uploadUrl:
                    `${bridgeUrl}/api/uploads/${encodeURIComponent(
                        playlist,
                    )}`,
            },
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
                        : "Falha ao preparar upload.",
            },
            {
                status: 400,
            },
        );
    }
}