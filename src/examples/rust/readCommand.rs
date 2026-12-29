use serde_json::{Map, Value};

pub struct ReadCommand {
    pub name: String,
    pub options: Value,
}

pub fn read_command(command: &Value) -> ReadCommand {
    let name = command["name"].as_str().unwrap_or_default().to_string();
    let mut values = Map::new();

    for option in command["options"].as_array().into_iter().flatten() {
        if option.get("options").is_some() {
            let inner = read_command(option);
            return ReadCommand {
                name: format!("{name} {}", inner.name),
                options: inner.options,
            };
        }
        let value = option.get("values").unwrap_or(&option["value"]);
        let option_name = option["name"].as_str().unwrap_or_default();
        values.insert(option_name.to_string(), value.clone());
    }

    ReadCommand {
        name,
        options: Value::Object(values),
    }
}
