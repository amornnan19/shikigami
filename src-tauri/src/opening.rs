use std::sync::atomic::{AtomicBool, Ordering};

use serde::Serialize;
use tauri::{AppHandle, Manager, State};

use crate::db::Database;
use crate::settings;

const OPENING_SETTING: &str = "ui.opening";
const OFF: &str = "off";
const ON: &str = "on";

#[cfg(feature = "e2e")]
const E2E_OPENING_ENV: &str = "SHIKIGAMI_E2E_OPENING";
#[cfg(feature = "e2e")]
const E2E_OPENING_HOLD_ENV: &str = "SHIKIGAMI_E2E_OPENING_HOLD_MS";

#[derive(Default)]
pub struct OpeningPlayed(AtomicBool);

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct OpeningPlan {
    pub play: bool,
    pub hold_ms: u64,
}

#[derive(Debug, Serialize)]
pub struct OpeningError {
    message: String,
}

impl OpeningError {
    fn new(message: impl ToString) -> Self {
        Self {
            message: message.to_string(),
        }
    }
}

fn enabled_from(stored: Option<&str>) -> bool {
    stored != Some(OFF)
}

fn read_enabled(connection: &rusqlite::Connection) -> rusqlite::Result<bool> {
    Ok(enabled_from(
        settings::get(connection, OPENING_SETTING)?.as_deref(),
    ))
}

fn plan_for(enabled: bool, first_launch: bool, allowed: bool, hold_ms: u64) -> OpeningPlan {
    if enabled && first_launch && allowed {
        OpeningPlan {
            play: true,
            hold_ms,
        }
    } else {
        OpeningPlan {
            play: false,
            hold_ms: 0,
        }
    }
}

#[cfg(feature = "e2e")]
fn test_build_plan() -> (bool, u64) {
    let allowed = std::env::var(E2E_OPENING_ENV).is_ok_and(|value| value == "1");
    let hold = std::env::var(E2E_OPENING_HOLD_ENV)
        .ok()
        .and_then(|value| value.parse().ok())
        .unwrap_or(0);
    (allowed, hold)
}

#[cfg(not(feature = "e2e"))]
fn test_build_plan() -> (bool, u64) {
    (true, 0)
}

#[tauri::command]
pub fn opening_plan(app: AppHandle, played: State<'_, OpeningPlayed>) -> OpeningPlan {
    let first_launch = !played.0.swap(true, Ordering::SeqCst);
    let enabled = app
        .try_state::<Database>()
        .and_then(|db| db.with_connection(read_enabled).ok())
        .unwrap_or(false);
    let (allowed, hold_ms) = test_build_plan();
    plan_for(enabled, first_launch, allowed, hold_ms)
}

#[tauri::command]
pub async fn get_opening_enabled(app: AppHandle) -> Result<bool, OpeningError> {
    tauri::async_runtime::spawn_blocking(move || {
        let db = app
            .try_state::<Database>()
            .ok_or_else(|| OpeningError::new("The app database is not available."))?;
        db.with_connection(read_enabled).map_err(OpeningError::new)
    })
    .await
    .map_err(OpeningError::new)?
}

#[tauri::command]
pub async fn set_opening_enabled(app: AppHandle, enabled: bool) -> Result<(), OpeningError> {
    tauri::async_runtime::spawn_blocking(move || {
        let db = app
            .try_state::<Database>()
            .ok_or_else(|| OpeningError::new("The app database is not available."))?;
        db.with_connection(|connection| {
            settings::set(connection, OPENING_SETTING, if enabled { ON } else { OFF })
        })
        .map_err(OpeningError::new)
    })
    .await
    .map_err(OpeningError::new)?
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn the_opening_is_on_unless_the_setting_says_off() {
        assert!(enabled_from(None));
        assert!(enabled_from(Some("on")));
        assert!(enabled_from(Some("garbage")));
        assert!(!enabled_from(Some("off")));
    }

    #[test]
    fn it_plays_only_on_the_first_launch_with_the_setting_on() {
        assert!(plan_for(true, true, true, 0).play);
        assert!(!plan_for(false, true, true, 0).play);
        assert!(!plan_for(true, false, true, 0).play);
        assert!(!plan_for(true, true, false, 0).play);
    }

    #[test]
    fn a_plan_that_does_not_play_has_no_hold() {
        assert_eq!(plan_for(false, true, true, 900).hold_ms, 0);
        assert_eq!(plan_for(true, true, true, 900).hold_ms, 900);
    }

    #[test]
    fn the_setting_round_trips_through_the_database() {
        let dir = tempfile::tempdir().unwrap();
        let db = Database::open(dir.path()).unwrap();
        assert!(db.with_connection(read_enabled).unwrap());
        db.with_connection(|c| settings::set(c, OPENING_SETTING, OFF))
            .unwrap();
        assert!(!db.with_connection(read_enabled).unwrap());
        db.with_connection(|c| settings::set(c, OPENING_SETTING, ON))
            .unwrap();
        assert!(db.with_connection(read_enabled).unwrap());
    }

    #[test]
    fn the_first_call_consumes_the_launch() {
        let played = OpeningPlayed::default();
        assert!(!played.0.swap(true, Ordering::SeqCst));
        assert!(played.0.swap(true, Ordering::SeqCst));
    }
}
