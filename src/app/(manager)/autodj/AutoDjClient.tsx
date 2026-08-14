// src/app/(manager)/autodj/AutoDjClient.tsx

"use client";

import {
  Activity,
  CircleAlert,
  Play,
  RadioTower,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  Square,
  Wifi,
  WifiOff,
} from "lucide-react";

import {
  useEffect,
  useState,
} from "react";

import styles from "./styles.module.scss";

type Command =
  | "start"
  | "stop"
  | "restart";

type AutoDjStatus =
  | "online"
  | "offline"
  | "unknown";

type MessageType =
  | "success"
  | "error"
  | null;

const labels: Record<
  Command,
  string
> = {
  start: "Iniciar AutoDJ",
  stop: "Parar AutoDJ",
  restart: "Reiniciar AutoDJ",
};

export default function AutoDjClient() {
  const [
    pending,
    setPending,
  ] =
    useState<Command | null>(
      null,
    );

  const [
    loading,
    setLoading,
  ] =
    useState(false);

  const [
    checking,
    setChecking,
  ] =
    useState(true);

  const [
    connected,
    setConnected,
  ] =
    useState(false);

  const [
    status,
    setStatus,
  ] =
    useState<AutoDjStatus>(
      "unknown",
    );

  const [
    message,
    setMessage,
  ] =
    useState("");

  const [
    messageType,
    setMessageType,
  ] =
    useState<MessageType>(
      null,
    );

  /* =========================================================
     CONSULTA STATUS
  ========================================================= */

  async function loadStatus() {
    setChecking(true);

    try {
      const response =
        await fetch(
          "/api/radio/autodj/check",
          {
            cache: "no-store",
          },
        );

      const data =
        await response.json();

      if (!response.ok) {
        throw new Error(
          data.error ||
          "Não foi possível consultar o AutoDJ.",
        );
      }

      setConnected(
        Boolean(data.connected),
      );

      setStatus(
        data.status ||
        "unknown",
      );
    } catch {
      setConnected(false);
      setStatus("unknown");
    } finally {
      setChecking(false);
    }
  }

  useEffect(() => {
    void loadStatus();
  }, []);

  /* =========================================================
     EXECUTA COMANDO
  ========================================================= */

  async function executeCommand() {
    if (!pending) {
      return;
    }

    setLoading(true);

    setMessage("");
    setMessageType(null);

    try {
      const command =
        pending;

      const response =
        await fetch(
          `/api/radio/autodj/${command}`,
          {
            method: "POST",
          },
        );

      const data =
        await response.json();

      if (!response.ok) {
        throw new Error(
          data.error ||
          "Não foi possível executar o comando.",
        );
      }

      setPending(null);

      setMessage(
        `${labels[command]} executado com sucesso.`,
      );

      setMessageType(
        "success",
      );

      await new Promise(
        (resolve) =>
          setTimeout(
            resolve,
            1200,
          ),
      );

      await loadStatus();
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Erro ao controlar o AutoDJ.",
      );

      setMessageType(
        "error",
      );
    } finally {
      setLoading(false);
    }
  }

  /* =========================================================
     STATUS
  ========================================================= */

  const statusLabel =
    checking
      ? "VERIFICANDO"
      : !connected
        ? "DESCONECTADO"
        : status ===
          "online"
          ? "ONLINE"
          : status ===
            "offline"
            ? "OFFLINE"
            : "DESCONHECIDO";

  const statusClass =
    checking
      ? styles.checking
      : !connected
        ? styles.disconnected
        : status ===
          "online"
          ? styles.online
          : status ===
            "offline"
            ? styles.offline
            : styles.unknown;

  const statusText =
    checking
      ? "Consultando o servidor..."
      : !connected
        ? "Sem conexão com o serviço da rádio"
        : status ===
          "online"
          ? "AutoDJ ligado"
          : status ===
            "offline"
            ? "AutoDJ desligado"
            : "Status não identificado";

  const StatusIcon =
    checking
      ? RefreshCw
      : connected
        ? status ===
          "online"
          ? Wifi
          : status ===
            "offline"
            ? WifiOff
            : CircleAlert
        : WifiOff;

  /* =========================================================
     TELA
  ========================================================= */

  return (
    <>
      <div className={styles.layout}>
        {/* ===================================================
            CARD PRINCIPAL
        =================================================== */}

        <section className={styles.controlCard}>
          <div className={styles.controlHeader}>
            <div className={styles.controlTitleArea}>
              <div className={styles.controlIcon}>
                <RadioTower size={24} />
              </div>

              <div>
                <span className={styles.eyebrow}>
                  TRANSMISSÃO AUTOMÁTICA
                </span>

                <h2 className={styles.title}>
                  AutoDJ
                </h2>
              </div>
            </div>

            <span
              className={`${styles.statusPill} ${statusClass}`}
            >
              {checking && (
                <RefreshCw
                  size={13}
                  className={styles.spin}
                />
              )}

              {!checking && (
                <span
                  className={styles.statusDot}
                />
              )}

              {statusLabel}
            </span>
          </div>

          <div className={styles.statusPanel}>
            <div className={styles.statusIconBox}>
              <StatusIcon
                size={27}
                className={
                  checking
                    ? styles.spin
                    : undefined
                }
              />
            </div>

            <div className={styles.statusInformation}>
              <span className={styles.statusCaption}>
                Status atual
              </span>

              <strong>
                {statusText}
              </strong>

              <p>
                {connected
                  ? "Conexão com o serviço de controle estabelecida."
                  : "O painel não conseguiu confirmar a conexão com o serviço de controle."}
              </p>
            </div>
          </div>

          <div className={styles.separator} />

          <div className={styles.actionsTitle}>
            <Activity size={17} />

            <span>
              Controles da transmissão
            </span>
          </div>

          <div className={styles.actions}>
            <button
              type="button"
              className={`${styles.button} ${styles.startButton}`}
              disabled={
                loading ||
                checking
              }
              onClick={() =>
                setPending(
                  "start",
                )
              }
            >
              <Play size={17} />

              <span>
                Iniciar
              </span>
            </button>

            <button
              type="button"
              className={`${styles.button} ${styles.stopButton}`}
              disabled={
                loading ||
                checking
              }
              onClick={() =>
                setPending(
                  "stop",
                )
              }
            >
              <Square size={16} />

              <span>
                Parar
              </span>
            </button>

            <button
              type="button"
              className={`${styles.button} ${styles.restartButton}`}
              disabled={
                loading ||
                checking
              }
              onClick={() =>
                setPending(
                  "restart",
                )
              }
            >
              <RotateCcw
                size={17}
              />

              <span>
                Reiniciar
              </span>
            </button>

            <button
              type="button"
              className={`${styles.button} ${styles.refreshButton}`}
              disabled={
                checking ||
                loading
              }
              onClick={() =>
                void loadStatus()
              }
            >
              <RefreshCw
                size={17}
                className={
                  checking
                    ? styles.spin
                    : undefined
                }
              />

              <span>
                {checking
                  ? "Verificando..."
                  : "Atualizar status"}
              </span>
            </button>
          </div>

          {message && (
            <div
              className={`${styles.message} ${messageType ===
                  "error"
                  ? styles.messageError
                  : styles.messageSuccess
                }`}
            >
              {messageType ===
                "error" ? (
                <CircleAlert
                  size={18}
                />
              ) : (
                <ShieldCheck
                  size={18}
                />
              )}

              <span>
                {message}
              </span>
            </div>
          )}
        </section>

        {/* ===================================================
            CARD DE SEGURANÇA
        =================================================== */}

        <aside className={styles.infoCard}>
          <div className={styles.infoIcon}>
            <ShieldCheck
              size={23}
            />
          </div>

          <span className={styles.infoBadge}>
            SEGURANÇA
          </span>

          <h3>
            Comandos protegidos
          </h3>

          <p>
            Alterações no AutoDJ exigem
            confirmação antes de serem
            enviadas ao servidor.
          </p>

          <div className={styles.infoDivider} />

          <div className={styles.infoItem}>
            <span>Conexão</span>

            <strong
              className={
                connected
                  ? styles.infoOnline
                  : styles.infoOffline
              }
            >
              {checking
                ? "Verificando"
                : connected
                  ? "Ativa"
                  : "Indisponível"}
            </strong>
          </div>

          <div className={styles.infoItem}>
            <span>
              Estado AutoDJ
            </span>

            <strong>
              {statusLabel}
            </strong>
          </div>
        </aside>
      </div>

      {/* =====================================================
          MODAL
      ===================================================== */}

      {pending && (
        <div className={styles.modalOverlay}>
          <div
            className={styles.modal}
            role="dialog"
            aria-modal="true"
            aria-labelledby="autodj-confirm-title"
          >
            <div className={styles.modalIcon}>
              <ShieldCheck
                size={25}
              />
            </div>

            <span className={styles.modalBadge}>
              CONFIRMAÇÃO DE SEGURANÇA
            </span>

            <h2
              id="autodj-confirm-title"
              className={styles.modalTitle}
            >
              Confirmar comando
            </h2>

            <p className={styles.modalText}>
              Tem certeza de que deseja executar{" "}
              <strong>
                {labels[pending]}
              </strong>
              ?
            </p>

            <div className={styles.modalWarning}>
              <CircleAlert
                size={18}
              />

              <span>
                Este comando será enviado imediatamente
                para o controle da rádio.
              </span>
            </div>

            <div className={styles.modalActions}>
              <button
                type="button"
                className={`${styles.button} ${styles.cancelButton}`}
                disabled={loading}
                onClick={() =>
                  setPending(null)
                }
              >
                Cancelar
              </button>

              <button
                type="button"
                className={`${styles.button} ${styles.confirmButton}`}
                disabled={loading}
                onClick={
                  executeCommand
                }
              >
                {loading ? (
                  <>
                    <RefreshCw
                      size={17}
                      className={
                        styles.spin
                      }
                    />

                    Executando...
                  </>
                ) : (
                  <>
                    <ShieldCheck
                      size={17}
                    />

                    Confirmar
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}