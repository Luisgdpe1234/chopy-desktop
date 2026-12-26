/// Chopy para Windows: una ventana propia que abre el panel web (la misma web
/// publicada, así se actualiza sola). La pantalla de arranque está en ../dist.
#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .run(tauri::generate_context!())
        .expect("no se pudo iniciar Chopy");
}
