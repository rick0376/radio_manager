// src/app/(manager)/autodj/page.tsx

import {
  RadioTower,
} from "lucide-react";

import { requirePermission } from "@/lib/session";

import AutoDjClient from "./AutoDjClient";

import styles from "./styles.module.scss";

export default async function Page() {
  await requirePermission(
    "canManageAutoDj",
  );

  return (
    <div className={styles.page}>
      <header className={styles.pageHeader}>
        <div className={styles.pageHeaderTop}>
          <div className={styles.pageHeaderIcon}>
            <RadioTower size={21} />
          </div>

          <h1 className={styles.pageTitle}>
            Controle do AutoDJ
          </h1>
        </div>

        <p className={styles.pageSubtitle}>
          Acompanhe o status da transmissão e controle o
          AutoDJ com confirmação de segurança.
        </p>
      </header>

      <AutoDjClient />
    </div>
  );
}