mod api;
mod gateway;

use api::request;
use gateway::{BotResult, connect};
use mutualzz_api_types::{GatewayDispatchEvents, InteractionType, Routes};
use reqwest::Method;
use serde_json::{Value, json};

async fn register_commands(ready: &Value) -> BotResult {
    let application_id = ready["applicationId"].as_str().unwrap_or_default();
    let route = Routes::application_commands(application_id);
    let commands = json!([
        { "name": "ping", "description": "Check that the bot works" }
    ]);
    request(Method::PUT, &route, |request| request.json(&commands)).await?;

    let bot_name = ready["user"]["globalName"].as_str().unwrap_or("Your bot");
    println!("{bot_name} is online");
    Ok(())
}

async fn answer(interaction: &Value) -> BotResult {
    let kind: InteractionType = serde_json::from_value(interaction["type"].clone())?;
    if kind != InteractionType::Command || interaction["command"]["name"] != "ping" {
        return Ok(());
    }

    let token = interaction["token"].as_str().unwrap_or_default();
    let route = Routes::interaction_replies(token);
    let reply = json!({ "content": "Pong!" });
    request(Method::POST, &route, |request| request.json(&reply)).await?;
    Ok(())
}

async fn handle_event(name: String, data: Value) -> BotResult {
    match name.as_str() {
        GatewayDispatchEvents::READY => register_commands(&data).await,
        GatewayDispatchEvents::INTERACTION_CREATE => answer(&data).await,
        _ => Ok(()),
    }
}

#[tokio::main]
async fn main() -> BotResult {
    connect(handle_event).await
}
