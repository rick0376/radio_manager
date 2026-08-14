// src/app/api/radio/settings/status/route.ts

import { cookies } from "next/headers";
import { NextResponse } from "next/server";

import { bridgeFetch } from "@/lib/bridge";
import { SESSION_COOKIE } from "@/lib/cookies";
import { validateOnPanel } from "@/lib/panel-api";

type BridgeResponse = Record<string, unknown>;

export async function GET() {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE)?.value;

    if (!token) {
        return NextResponse.json(
            { error: "Não autorizado." },
            { status: 401 }
        );
    }

    const session = await validateOnPanel(token);

    if (
        !session.allowed ||
        !session.user?.canManageRadioSettings
    ) {
        return NextResponse.json(
            { error: "Não autorizado." },
            { status: 403 }
        );
    }

    try {
        const response = await bridgeFetch(
            "/api/settings/status",
            {
                method: "GET",
                cache: "no-store",
            }
        );

        const responseText = await response.text();

        let data: BridgeResponse;

        try {
            data = JSON.parse(responseText) as BridgeResponse;
        } catch {
            data = {
                error:
                    responseText.trim() ||
                    "Não foi possível consultar as configurações.",
            };
        }

        return NextResponse.json(data, {
            status: response.status,
        });
    } catch (error) {
        return NextResponse.json(
            {
                error:
                    error instanceof Error
                        ? error.message
                        : "Não foi possível consultar as configurações.",
            },
            { status: 502 }
        );
    }
}