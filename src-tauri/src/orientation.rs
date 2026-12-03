/// Route policy crosses the native boundary here; desktop remains unchanged.
#[tauri::command]
pub async fn set_orientation(
    _window: tauri::WebviewWindow,
    allow_portrait: bool,
) -> Result<(), String> {
    #[cfg(target_os = "ios")]
    {
        unsafe extern "C" {
            fn fall_set_orientation(
                view_controller: *mut std::ffi::c_void,
                allow_portrait: bool,
            ) -> std::ffi::c_int;
        }

        let (sender, mut receiver) = tauri::async_runtime::channel(1);
        // UIKit work must happen on the UI thread. Await its result without
        // blocking that thread, including when the app resumes from background.
        _window
            .with_webview(move |webview| {
                let result =
                    unsafe { fall_set_orientation(webview.view_controller(), allow_portrait) };
                let _ = sender.try_send(result);
            })
            .map_err(|error| error.to_string())?;
        match receiver.recv().await {
            Some(0) => Ok(()),
            Some(1) => Err("The iOS host does not support route orientation updates".into()),
            Some(_) => Err("The iOS window scene is not ready for orientation updates".into()),
            None => Err("The iOS orientation update was interrupted".into()),
        }
    }
    #[cfg(target_os = "android")]
    {
        let (sender, mut receiver) = tauri::async_runtime::channel(1);
        _window
            .with_webview(move |webview| {
                webview.jni_handle().exec(move |env, activity, _| {
                    // ActivityInfo.SCREEN_ORIENTATION_SENSOR / SENSOR_LANDSCAPE.
                    // Sensor landscape permits both directions. The Activity handles
                    // configuration changes without replacing the match document.
                    let orientation: i32 = if allow_portrait { 4 } else { 6 };
                    let result = env
                        .call_method(
                            activity,
                            "setRequestedOrientation",
                            "(I)V",
                            &[orientation.into()],
                        )
                        .map(|_| ())
                        .map_err(|error| error.to_string());
                    if result.is_err() {
                        // Do not leave a Java exception pending on Wry's UI thread.
                        let _ = env.exception_clear();
                    }
                    let _ = sender.try_send(result);
                });
            })
            .map_err(|error| error.to_string())?;
        receiver
            .recv()
            .await
            .ok_or("The Android orientation update was interrupted")?
    }
    #[cfg(not(any(target_os = "ios", target_os = "android")))]
    {
        let _ = allow_portrait;
        Ok(())
    }
}
