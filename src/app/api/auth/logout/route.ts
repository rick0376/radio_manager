import { NextResponse } from "next/server";
import { SESSION_COOKIE, secureCookie } from "@/lib/cookies";
export async function POST() { const response=NextResponse.json({ok:true}); response.cookies.set(SESSION_COOKIE,"",{httpOnly:true,secure:secureCookie,sameSite:"lax",path:"/",maxAge:0}); return response; }
