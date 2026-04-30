use std::io::Read;
use tegra_swizzle::{BlockHeight, swizzle::deswizzle_block_linear};

// Learn more about Tauri commands at https://tauri.app/develop/calling-rust/
#[tauri::command]
fn greet(name: &str) -> String {
    format!("Hello, {}! You've been greeted from Rust!", name)
}

#[tauri::command]
async fn get_deswizzled_image(
    path: String, 
    width: u32, 
    height: u32
) -> Result<Vec<u8>, String> {
    // 1. Open the file handle
    let file = std::fs::File::open(&path)
        .map_err(|e| format!("Failed to open file: {}", e))?;

    // 2. Initialize Zstd decoder and decompress
    // This handles the "unzipping" on the fly
    let mut decoder = zstd::stream::read::Decoder::new(file)
        .map_err(|e| format!("Zstd decoder initialization failed: {}", e))?;
    
    let mut decompressed_buffer = Vec::new();
    decoder.read_to_end(&mut decompressed_buffer)
        .map_err(|e| format!("Failed to decompress Zstd data: {}", e))?;

    // 3. Define texture parameters
    // Standard RGBA8 = 4 bytes per pixel
    let bytes_per_pixel = 4; 
    let block_height = BlockHeight::Sixteen;

    // 4. Perform the deswizzle on the decompressed data
    let deswizzled = deswizzle_block_linear(
        width, 
        height, 
        1, 
        &decompressed_buffer, 
        block_height, 
        bytes_per_pixel
    ).map_err(|e| format!("Deswizzle failed: {:?}", e))?;

    Ok(deswizzled)
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![greet])
        .invoke_handler(tauri::generate_handler![get_deswizzled_image])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
