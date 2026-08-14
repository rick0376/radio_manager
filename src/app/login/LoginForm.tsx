// src/app/login/LoginForm.tsx

"use client";

import {
    useState,
} from "react";

import {
    useRouter,
} from "next/navigation";

import {
    Eye,
    EyeOff,
} from "lucide-react";

import styles from "./styles.module.scss";

export function LoginForm() {
    const router =
        useRouter();

    const [
        username,
        setUsername,
    ] =
        useState("");

    const [
        password,
        setPassword,
    ] =
        useState("");

    const [
        showPassword,
        setShowPassword,
    ] =
        useState(false);

    const [
        error,
        setError,
    ] =
        useState("");

    const [
        loading,
        setLoading,
    ] =
        useState(false);

    async function submit(
        event: React.FormEvent<HTMLFormElement>,
    ) {
        event.preventDefault();

        setLoading(true);
        setError("");

        try {
            const response =
                await fetch(
                    "/api/auth/login",
                    {
                        method: "POST",

                        headers: {
                            "Content-Type":
                                "application/json",
                        },

                        body:
                            JSON.stringify({
                                username,
                                password,
                            }),
                    },
                );

            const data =
                await response.json();

            if (!response.ok) {
                setError(
                    data.error ||
                    "Acesso negado.",
                );

                return;
            }

            router.replace(
                "/acesso",
            );

            router.refresh();
        } catch {
            setError(
                "Falha de conexão.",
            );
        } finally {
            setLoading(false);
        }
    }

    return (
        <form
            className={styles.form}
            onSubmit={submit}
        >
            <label>
                Usuário

                <input
                    value={username}
                    onChange={(event) =>
                        setUsername(
                            event.target.value,
                        )
                    }
                    autoComplete="username"
                    required
                />
            </label>

            <label>
                Senha

                <div
                    className={
                        styles.passwordField
                    }
                >
                    <input
                        type={
                            showPassword
                                ? "text"
                                : "password"
                        }
                        value={password}
                        onChange={(event) =>
                            setPassword(
                                event.target.value,
                            )
                        }
                        autoComplete="current-password"
                        required
                    />

                    <button
                        type="button"
                        className={
                            styles.passwordToggle
                        }
                        onClick={() =>
                            setShowPassword(
                                (current) =>
                                    !current,
                            )
                        }
                        aria-label={
                            showPassword
                                ? "Ocultar senha"
                                : "Mostrar senha"
                        }
                        title={
                            showPassword
                                ? "Ocultar senha"
                                : "Mostrar senha"
                        }
                    >
                        {showPassword ? (
                            <EyeOff size={20} />
                        ) : (
                            <Eye size={20} />
                        )}
                    </button>
                </div>
            </label>

            {error && (
                <div className="errorBox">
                    {error}
                </div>
            )}

            <button
                type="submit"
                disabled={loading}
            >
                {loading
                    ? "Entrando..."
                    : "Entrar"}
            </button>
        </form>
    );
}