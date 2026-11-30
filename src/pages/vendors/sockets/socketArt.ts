import type { SocketLetter } from "./socketCode";

export const SOCKET_ART_DIR = "/icons/vendors/sockets";

export const SOCKET_COLORS: Record<Exclude<SocketLetter, "?">, { name: string; icon: string }> = {
  К: { name: "Красное", icon: `${SOCKET_ART_DIR}/red.webp` },
  З: { name: "Зелёное", icon: `${SOCKET_ART_DIR}/green.webp` },
  С: { name: "Синее", icon: `${SOCKET_ART_DIR}/blue.webp` },
  Б: { name: "Белое", icon: `${SOCKET_ART_DIR}/white.webp` },
};
