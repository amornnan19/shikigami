use serde::Serialize;
use tauri::menu::{Menu, MenuEvent, MenuItem, PredefinedMenuItem, Submenu};
use tauri::{AppHandle, Emitter, Wry};

pub const ABOUT_MENU_ID: &str = "about";
pub const SHOW_ABOUT_EVENT: &str = "show-about";

const NOTICE: &str = include_str!("../../NOTICE");

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct AppInfo {
    version: &'static str,
    target: String,
}

fn app_info_value() -> AppInfo {
    AppInfo {
        version: env!("CARGO_PKG_VERSION"),
        target: format!("{}-{}", std::env::consts::ARCH, std::env::consts::OS),
    }
}

#[tauri::command]
pub fn app_info() -> AppInfo {
    app_info_value()
}

#[tauri::command]
pub fn third_party_notices() -> &'static str {
    NOTICE
}

pub fn build_menu(app: &AppHandle) -> tauri::Result<Menu<Wry>> {
    let about = MenuItem::with_id(app, ABOUT_MENU_ID, "About Shikigami", true, None::<&str>)?;
    let app_menu = Submenu::with_items(
        app,
        "Shikigami",
        true,
        &[
            &about,
            &PredefinedMenuItem::separator(app)?,
            &PredefinedMenuItem::services(app, None)?,
            &PredefinedMenuItem::separator(app)?,
            &PredefinedMenuItem::hide(app, None)?,
            &PredefinedMenuItem::hide_others(app, None)?,
            &PredefinedMenuItem::show_all(app, None)?,
            &PredefinedMenuItem::separator(app)?,
            &PredefinedMenuItem::quit(app, None)?,
        ],
    )?;
    let edit_menu = Submenu::with_items(
        app,
        "Edit",
        true,
        &[
            &PredefinedMenuItem::undo(app, None)?,
            &PredefinedMenuItem::redo(app, None)?,
            &PredefinedMenuItem::separator(app)?,
            &PredefinedMenuItem::cut(app, None)?,
            &PredefinedMenuItem::copy(app, None)?,
            &PredefinedMenuItem::paste(app, None)?,
            &PredefinedMenuItem::select_all(app, None)?,
        ],
    )?;
    let window_menu = Submenu::with_items(
        app,
        "Window",
        true,
        &[
            &PredefinedMenuItem::minimize(app, None)?,
            &PredefinedMenuItem::close_window(app, None)?,
        ],
    )?;
    Menu::with_items(app, &[&app_menu, &edit_menu, &window_menu])
}

pub fn on_menu_event(app: &AppHandle, event: MenuEvent) {
    if event.id().as_ref() == ABOUT_MENU_ID {
        show_about(app);
    }
}

fn show_about(app: &AppHandle) {
    let _ = app.emit(SHOW_ABOUT_EVENT, ());
}

#[cfg(feature = "e2e")]
#[tauri::command]
pub fn e2e_choose_about_menu(app: AppHandle) {
    show_about(&app);
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn app_info_reports_the_package_version_and_a_target() {
        let info = app_info_value();
        assert_eq!(info.version, env!("CARGO_PKG_VERSION"));
        assert!(info.target.contains(std::env::consts::OS));
    }

    #[test]
    fn the_notices_start_with_the_product_and_list_the_crates() {
        let text = third_party_notices();
        assert!(text.starts_with("Shikigami\n"));
        assert!(text.contains("## Rust crates"));
    }
}
