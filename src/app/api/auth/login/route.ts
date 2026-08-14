// src/app/api/auth/login/route.ts

import { NextResponse } from "next/server";
import { cookies, headers } from "next/headers";
import { z } from "zod";

import {
  DEVICE_COOKIE,
  DEVICE_MAX_AGE,
  SESSION_COOKIE,
  SESSION_MAX_AGE,
  secureCookie,
} from "@/lib/cookies";

import { loginOnPanel } from "@/lib/panel-api";

const schema = z.object({
  username: z
    .string()
    .trim()
    .min(1)
    .max(100),

  password: z
    .string()
    .min(1)
    .max(300),
});

export async function POST(
  request: Request,
) {
  try {
    const input =
      schema.parse(
        await request.json(),
      );

    const store =
      await cookies();

    const deviceId =
      store.get(
        DEVICE_COOKIE,
      )?.value ||
      crypto.randomUUID();

    const agent =
      (await headers()).get(
        "user-agent",
      ) || "Navegador";

    const result =
      await loginOnPanel({
        ...input,
        deviceId,
        deviceName:
          agent.slice(
            0,
            180,
          ),
      });

    if (
      !result.allowed ||
      !result.accessToken ||
      !result.user
    ) {
      return NextResponse.json(
        {
          error:
            result.error ||
            "Acesso negado.",
        },
        {
          status: 401,
        },
      );
    }

    if (
      !result.user
        .canAccessRadioManager
    ) {
      return NextResponse.json(
        {
          error:
            "Este usuário não tem acesso ao LHP Radio Manager.",
        },
        {
          status: 403,
        },
      );
    }

    const response =
      NextResponse.json({
        ok: true,
        user: result.user,
      });

    response.cookies.set(
      SESSION_COOKIE,
      result.accessToken,
      {
        httpOnly: true,
        secure: secureCookie,
        sameSite: "lax",
        path: "/",
        maxAge:
          result.expiresInSeconds ||
          SESSION_MAX_AGE,
      },
    );

    response.cookies.set(
      DEVICE_COOKIE,
      deviceId,
      {
        httpOnly: true,
        secure: secureCookie,
        sameSite: "lax",
        path: "/",
        maxAge:
          DEVICE_MAX_AGE,
      },
    );

    return response;
  } catch (error) {
    if (
      error instanceof
      z.ZodError
    ) {
      return NextResponse.json(
        {
          error:
            "Informe usuário e senha.",
        },
        {
          status: 400,
        },
      );
    }

    return NextResponse.json(
      {
        error:
          "Não foi possível realizar o login.",
      },
      {
        status: 400,
      },
    );
  }
}