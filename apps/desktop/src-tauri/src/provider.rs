use std::{cell::Cell, rc::Rc};
use tauri::WebviewWindow;
use webview2_com::{
    take_pwstr, Microsoft::Web::WebView2::Win32::ICoreWebView2NavigationCompletedEventArgs2,
    NavigationCompletedEventHandler, NavigationStartingEventHandler,
};
use windows::core::{Interface, PWSTR};

/// Observe the publisher iframe only; a failing ad or tracking pixel isn't a game failure.
pub fn monitor(window: &WebviewWindow, embed_path: String) -> tauri::Result<()> {
    window.with_webview(move |platform| unsafe {
        let Ok(view) = platform.controller().CoreWebView2() else {
            return;
        };
        let navigation = Rc::new(Cell::new(None));
        let track = navigation.clone();
        let mut token = 0;
        let start = NavigationStartingEventHandler::create(Box::new(move |_, args| {
            let Some(args) = args else { return Ok(()) };
            let mut value = PWSTR::null();
            args.Uri(&mut value)?;
            if let Ok(url) = tauri::Url::parse(&take_pwstr(value)) {
                if matches!(url.host_str(), Some("y8.com" | "www.y8.com" | "vi.y8.com"))
                    && url.path() == embed_path
                {
                    let mut id = 0;
                    args.NavigationId(&mut id)?;
                    track.set(Some(id));
                }
            }
            Ok(())
        }));
        if view
            .add_FrameNavigationStarting(&start, &mut token)
            .is_err()
        {
            return;
        }
        let done = NavigationCompletedEventHandler::create(Box::new(move |sender, args| {
            let (Some(view), Some(args)) = (sender, args) else {
                return Ok(());
            };
            let mut id = 0;
            args.NavigationId(&mut id)?;
            if navigation.get() != Some(id) {
                return Ok(());
            }
            navigation.set(None);
            let mut ok = Default::default();
            args.IsSuccess(&mut ok)?;
            let mut status = 0;
            if let Ok(http) = args.cast::<ICoreWebView2NavigationCompletedEventArgs2>() {
                http.HttpStatusCode(&mut status)?;
            }
            if !ok.as_bool() || status >= 400 {
                let script = windows::core::w!(
                    "window.dispatchEvent(new Event('gavix-provider-unavailable'))"
                );
                view.ExecuteScript(script, None)?;
            }
            Ok(())
        }));
        let _ = view.add_FrameNavigationCompleted(&done, &mut token);
    })
}
