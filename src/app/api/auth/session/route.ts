import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { SESSION_COOKIE, SESSION_MAX_AGE, secureCookie } from "@/lib/cookies";
import { validateOnPanel } from "@/lib/panel-api";
export async function GET() { const token=(await cookies()).get(SESSION_COOKIE)?.value; if(!token)return NextResponse.json({authenticated:false},{status:401}); const result=await validateOnPanel(token); if(!result.allowed||!result.user||!result.project)return NextResponse.json({authenticated:false,error:result.error},{status:401}); const response=NextResponse.json({authenticated:true,user:result.user,project:result.project}); if(result.accessToken)response.cookies.set(SESSION_COOKIE,result.accessToken,{httpOnly:true,secure:secureCookie,sameSite:"lax",path:"/",maxAge:result.expiresInSeconds||SESSION_MAX_AGE}); return response; }
