use mutualzz_api_types::Routes;
use reqwest::Method;
use serde_json::{Map, Value};

use crate::{api::request, gateway::BotResult};

pub async fn reply(interaction: &Value, body: Value) -> BotResult {
    let token = interaction["token"].as_str().unwrap_or_default();
    let route = Routes::interaction_replies(token);
    request(Method::POST, &route, |request| request.json(&body)).await?;
    Ok(())
}

pub async fn change_message(interaction: &Value, body: Value) -> BotResult {
    let token = interaction["token"].as_str().unwrap_or_default();
    let route = Routes::interaction_message(token);
    request(Method::PATCH, &route, |request| request.json(&body)).await?;
    Ok(())
}

pub async fn open_modal(interaction: &Value, body: Value) -> BotResult {
    let token = interaction["token"].as_str().unwrap_or_default();
    let route = Routes::interaction_modal(token);
    request(Method::POST, &route, |request| request.json(&body)).await?;
    Ok(())
}

pub fn read_options(interaction: &Value) -> Value {
    let mut options = Map::new();
    for option in interaction["command"]["options"]
        .as_array()
        .into_iter()
        .flatten()
    {
        if let (Some(name), Some(value)) = (option["name"].as_str(), option.get("value")) {
            options.insert(name.to_string(), value.clone());
        }
    }
    Value::Object(options)
}
