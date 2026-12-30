import { contextBridge } from "electron";

// Deliberately expose no filesystem, shell, database, or unrestricted IPC APIs.
// Add narrowly scoped, validated capabilities only when a feature requires them.
contextBridge.exposeInMainWorld("epis", Object.freeze({
  appVersion: "0.1.0",
  runtime: "desktop",
}));
