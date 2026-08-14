// src/lib/api-auth.ts

import { cookies } from "next/headers";

import { SESSION_COOKIE } from "./cookies";
import { validateOnPanel } from "./panel-api";
import { hasRadioPermission } from "./session";

import type { RadioPermission } from "./types";

export async function authorizeApi(
    permission?:
        | RadioPermission
        | RadioPermission[],
) {
    const token =
        (await cookies()).get(
            SESSION_COOKIE,
        )?.value;

    if (!token) {
        return {
            ok: false as const,
            status: 401,
            error: "Não autorizado.",
        };
    }

    const session =
        await validateOnPanel(token);

    if (
        !session.allowed ||
        !session.user ||
        !session.project
    ) {
        return {
            ok: false as const,
            status: 401,
            error:
                session.error ||
                "Sessão inválida.",
        };
    }

    /*
     * Guardamos em constantes para o
     * TypeScript saber que existem.
     */
    const user = session.user;
    const project = session.project;

    if (
        !user.canAccessRadioManager
    ) {
        return {
            ok: false as const,
            status: 403,
            error:
                "Acesso ao Radio Manager bloqueado.",
        };
    }

    /*
     * Uma única permissão.
     */
    if (
        typeof permission === "string"
    ) {
        if (
            !hasRadioPermission(
                user,
                permission,
            )
        ) {
            return {
                ok: false as const,
                status: 403,
                error:
                    "Permissão não liberada.",
            };
        }
    }

    /*
     * Várias permissões:
     * basta possuir UMA delas.
     */
    if (
        Array.isArray(permission)
    ) {
        const allowed =
            permission.some(
                (item) =>
                    hasRadioPermission(
                        user,
                        item,
                    ),
            );

        if (!allowed) {
            return {
                ok: false as const,
                status: 403,
                error:
                    "Permissão não liberada.",
            };
        }
    }

    return {
        ok: true as const,
        user,
        project,

        accessToken:
            session.accessToken ||
            token,
    };
}