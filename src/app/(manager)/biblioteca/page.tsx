// src/app/(manager)/biblioteca/page.tsx

import { Library } from "lucide-react";

import { requirePermission } from "@/lib/session";

import { LibraryClient } from "./LibraryClient";

import styles from "./styles.module.scss";

export default async function Page() {
    const session = await requirePermission(
        "canViewRadioLibrary",
    );

    return (
        <div className={styles.page}>
            <header className={styles.pageHeader}>
                <div className={styles.pageHeaderTop}>
                    <div className={styles.pageHeaderIcon}>
                        <Library size={21} />
                    </div>

                    <h1 className={styles.pageTitle}>
                        Biblioteca de músicas
                    </h1>
                </div>

                <p className={styles.pageSubtitle}>
                    Consulte, envie e exclua arquivos MP3 conforme as
                    permissões liberadas para o seu usuário.
                </p>
            </header>

            <LibraryClient
                canUpload={session.user.canUploadRadioTracks}
                canDelete={session.user.canDeleteRadioTracks}
            />
        </div>
    );
}