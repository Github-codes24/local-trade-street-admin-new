import { io } from "socket.io-client";

const API_BASE =
  import.meta.env.VITE_API_BASE_URL || "https://e-talash-backend.onrender.com/api";
const SOCKET_URL = API_BASE.replace(/\/admin\/?$/, "").replace(/\/api\/?$/, "");

let adminSocket = null;

export const getAdminSocket = () => {
  if (!adminSocket) {
    adminSocket = io(SOCKET_URL, {
      withCredentials: true,
      transports: ["websocket", "polling"],
      auth: {
        role: "admin",
        token: localStorage.getItem("token") || undefined,
      },
    });

    adminSocket.on("connect", () => {
      adminSocket.emit("join:admin");
    });
  }
  return adminSocket;
};
