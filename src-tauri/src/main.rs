// En Windows, sin ventana de consola detrás del programa
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

fn main() {
    chopy_lib::run()
}
