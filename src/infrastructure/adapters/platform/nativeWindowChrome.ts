import { isTauri } from "@tauri-apps/api/core";
import { getCurrentWindow } from "@tauri-apps/api/window";

declare global {
  interface Window {
    /** Injected by the macOS native host before the document loads. */
    readonly __FALL_MACOS_TITLEBAR__?: boolean;
    /** Injected by the Windows native host before the document loads. */
    readonly __FALL_WINDOWS_TITLEBAR__?: boolean;
  }
}

export function hasMacOsWindowChrome(): boolean {
  return isTauri() && window.__FALL_MACOS_TITLEBAR__ === true;
}

export function hasWindowsWindowChrome(): boolean {
  return isTauri() && window.__FALL_WINDOWS_TITLEBAR__ === true;
}

export const readWindowMaximized = () => getCurrentWindow().isMaximized();
export const minimizeWindow = () => getCurrentWindow().minimize();
export const toggleWindowMaximized = () => getCurrentWindow().toggleMaximize();
export const closeWindow = () => getCurrentWindow().close();
export const observeWindowSize = (notify: () => void) => getCurrentWindow().onResized(notify);
