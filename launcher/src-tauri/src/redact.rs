// SPDX-License-Identifier: GPL-3.0-or-later
//! Defense in depth for the allowlisted diagnostic fields.
use regex::Regex;
use serde_json::Value;

pub fn to_json(mut data: Value, user: &str) -> serde_json::Result<String> {
    let paths = Regex::new(r#"(?i)(?:[a-z]:[\\/]|\\\\|/users/|/home/)[^"\r\n]*"#).unwrap();
    let name = (!user.trim().is_empty()).then(|| {
        regex::RegexBuilder::new(&regex::escape(user))
            .case_insensitive(true)
            .build()
            .unwrap()
    });
    clean_strings(&mut data, &paths, name.as_ref());
    serde_json::to_string_pretty(&data)
}

// Field names belong to the report schema. Only string values can contain personal text.
fn clean_strings(value: &mut Value, paths: &Regex, name: Option<&Regex>) {
    match value {
        Value::String(s) => {
            let text = paths.replace_all(s, "[path]");
            *s = match name {
                Some(re) => re.replace_all(&text, "[user]").into_owned(),
                None => text.into_owned(),
            };
        }
        Value::Array(items) => {
            for item in items {
                clean_strings(item, paths, name);
            }
        }
        Value::Object(fields) => {
            for field in fields.values_mut() {
                clean_strings(field, paths, name);
            }
        }
        _ => {}
    }
}

#[test]
fn personal_paths() {
    let text = to_json(
        Value::from("ЖАН C:\\Users\\жан\\My Files\\a\nD:/games/test\n\\\\host\\share\\private"),
        "жан",
    )
    .unwrap();
    for word in ["ЖАН", "жан", "Files", "games", "share"] {
        assert!(!text.contains(word))
    }
}

#[test]
fn username_does_not_rename_report_fields() {
    let data = serde_json::json!({"pc": {"gpu_name": "PC"}, "errors": ["pc"]});
    let text = to_json(data, "PC").unwrap();
    let parsed: Value = serde_json::from_str(&text).unwrap();
    assert_eq!(
        parsed,
        serde_json::json!({"pc": {"gpu_name": "[user]"}, "errors": ["[user]"]})
    );
}

#[test]
fn numeric_username_does_not_corrupt_measurements() {
    let data = serde_json::json!({"session": {"points": [{"fps": 123.5}]}, "name": "123"});
    let text = to_json(data, "123").unwrap();
    let parsed: Value = serde_json::from_str(&text).unwrap();
    assert_eq!(parsed["session"]["points"][0]["fps"], 123.5);
    assert_eq!(parsed["name"], "[user]");
}
