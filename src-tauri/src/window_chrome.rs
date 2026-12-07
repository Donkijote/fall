/// Mark the desktop overlay before React starts, without user-agent detection or
/// an asynchronous platform query that would shift the first rendered layout.
pub fn init<R: tauri::Runtime>() -> tauri::plugin::TauriPlugin<R> {
    #[cfg(target_os = "macos")]
    let marker = "__FALL_MACOS_TITLEBAR__";
    #[cfg(target_os = "windows")]
    let marker = "__FALL_WINDOWS_TITLEBAR__";
    tauri::plugin::Builder::new("window-chrome")
        .js_init_script(format!(
            "Object.defineProperty(window, '{marker}', {{ value: true }});"
        ))
        .build()
}
