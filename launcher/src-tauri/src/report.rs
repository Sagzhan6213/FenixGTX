// SPDX-License-Identifier: GPL-3.0-or-later
use crate::{hardware, logscan, redact, settings};
use std::{fs, io::Write};
#[tauri::command]
pub async fn create_report() -> Result<String, String> {
    let root = settings::base_dir();
    let scan = logscan::summary(&root).map_err(|e| e.to_string())?;
    let hw = hardware::detect_hardware();
    let checks = crate::checks::inspect(
        std::path::Path::new(&settings::load_launcher_config(&root).game_exe),
        &hw.vendor,
        &hw.driver_version,
    );
    // Never include original log lines, configuration files, user IDs or paths.
    let data = serde_json::json!({"launcher":settings::LAUNCHER_VERSION,"pc":hw,"missing":checks.missing,"graphics_bytes":checks.graphics_bytes,"commit_mb":checks.memory.commit_mb,"intel":checks.intel_warning,"nvidia_621":checks.nvidia_621_warning,"tdr_delay_secs":checks.tdr_delay_secs,"session":scan});
    let text = redact::to_json(data, &std::env::var("USERNAME").unwrap_or_default())
        .map_err(|e| e.to_string())?;
    let out = root.join("logs");
    fs::create_dir_all(&out).map_err(|e| e.to_string())?;
    let name = format!(
        "Fenix-report-{}.zip",
        std::time::SystemTime::now()
            .duration_since(std::time::UNIX_EPOCH)
            .unwrap()
            .as_millis()
    );
    let mut z =
        zip::ZipWriter::new(fs::File::create_new(out.join(&name)).map_err(|e| e.to_string())?);
    z.start_file("diagnostics.json", zip::write::SimpleFileOptions::default())
        .map_err(|e| e.to_string())?;
    z.write_all(text.as_bytes()).map_err(|e| e.to_string())?;
    z.finish().map_err(|e| e.to_string())?;
    Ok(format!("logs\\{name}"))
}
