// src/app/login/page.tsx

import Image from "next/image";
import { redirect } from "next/navigation";

import { readManagerSession } from "@/lib/session";

import { LoginForm } from "./LoginForm";

import styles from "./styles.module.scss";

export default async function LoginPage() {
    const session =
        await readManagerSession();

    if (
        session &&
        session.user.canAccessRadioManager
    ) {
        redirect("/acesso");
    }

    return (
        <main className={styles.page}>
            <section className={styles.card}>
                <Image
                    src="/brand/logo.png"
                    alt="LHP Systems"
                    width={108}
                    height={108}
                    className={styles.logo}
                />

                <span className={styles.badge}>
                    GERENCIAMENTO DA RÁDIO
                </span>

                <h1>
                    LHP Radio Manager
                </h1>

                <p>
                    Entre com o acesso liberado no Painel LHP.
                </p>

                <LoginForm />

                <small>
                    O acesso, a validade e as permissões são
                    controlados pelo painel central.
                </small>
            </section>
        </main>
    );
}