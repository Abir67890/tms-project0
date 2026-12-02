mod desktop_auth;

use std::sync::Mutex;
use tauri::State;

struct AppState {
    store_lock: Mutex<()>,
}

fn with_store_lock<T, F>(state: State<'_, AppState>, operation: F) -> Result<T, String>
where
    F: FnOnce() -> Result<T, String>,
{
    let _guard = state.store_lock.lock().map_err(|_| "Impossible de verrouiller le store local".to_string())?;
    operation()
}

#[tauri::command]
fn desktop_bootstrap(state: State<'_, AppState>) -> Result<desktop_auth::BootstrapPayload, String> {
    with_store_lock(state, desktop_auth::bootstrap)
}

#[tauri::command]
fn desktop_create_account(state: State<'_, AppState>, payload: desktop_auth::CreateAccountRequest) -> Result<desktop_auth::BootstrapPayload, String> {
    with_store_lock(state, || desktop_auth::create_account(payload))
}

#[tauri::command]
fn desktop_login(state: State<'_, AppState>, payload: desktop_auth::LoginRequest) -> Result<desktop_auth::BootstrapPayload, String> {
    with_store_lock(state, || desktop_auth::login(payload))
}

#[tauri::command]
fn desktop_lock_session(state: State<'_, AppState>) -> Result<desktop_auth::BootstrapPayload, String> {
    with_store_lock(state, desktop_auth::lock_session)
}

#[tauri::command]
fn desktop_unlock_session(state: State<'_, AppState>, password: String) -> Result<desktop_auth::BootstrapPayload, String> {
    with_store_lock(state, || desktop_auth::unlock_session(password))
}

#[tauri::command]
fn desktop_logout(state: State<'_, AppState>) -> Result<desktop_auth::BootstrapPayload, String> {
    with_store_lock(state, desktop_auth::logout)
}

#[tauri::command]
fn desktop_touch_activity(state: State<'_, AppState>) -> Result<desktop_auth::BootstrapPayload, String> {
    with_store_lock(state, desktop_auth::touch_activity)
}

#[tauri::command]
fn desktop_change_password(state: State<'_, AppState>, payload: desktop_auth::ChangePasswordRequest) -> Result<desktop_auth::BootstrapPayload, String> {
    with_store_lock(state, || desktop_auth::change_password(payload))
}

#[tauri::command]
fn desktop_reset_password(state: State<'_, AppState>, payload: desktop_auth::ResetPasswordRequest) -> Result<serde_json::Value, String> {
    with_store_lock(state, || desktop_auth::reset_password(payload))
}

#[tauri::command]
fn desktop_save_preferences(state: State<'_, AppState>, payload: desktop_auth::SavePreferencesRequest) -> Result<desktop_auth::BootstrapPayload, String> {
    with_store_lock(state, || desktop_auth::save_preferences(payload))
}

#[tauri::command]
fn desktop_update_profile(state: State<'_, AppState>, payload: desktop_auth::UpdateProfileRequest) -> Result<desktop_auth::BootstrapPayload, String> {
    with_store_lock(state, || desktop_auth::update_profile(payload))
}

#[tauri::command]
fn desktop_list_security_events(state: State<'_, AppState>, limit: Option<usize>) -> Result<Vec<desktop_auth::SecurityEventPayload>, String> {
    with_store_lock(state, || desktop_auth::list_security_events(limit))
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .manage(AppState {
            store_lock: Mutex::new(()),
        })
        .invoke_handler(tauri::generate_handler![
            desktop_bootstrap,
            desktop_create_account,
            desktop_login,
            desktop_lock_session,
            desktop_unlock_session,
            desktop_logout,
            desktop_touch_activity,
            desktop_change_password,
            desktop_reset_password,
            desktop_save_preferences,
            desktop_update_profile,
            desktop_list_security_events
        ])
        .run(tauri::generate_context!())
        .expect("error while running ErgoAI TMS desktop");
}
