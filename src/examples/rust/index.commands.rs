mod api;
mod command;
mod commands;
mod gateway;
mod interactions;

use api::request;
use commands::COMMANDS;
use gateway::{BotResult, connect};
use interactions::reply;
use mutualzz_api_types::{GatewayDispatchEvents, InteractionType, MessageFlags, Routes};
use reqwest::Method;
use serde_json::{Value, json};

async fn register_commands(ready: &Value) -> BotResult {
    let application_id = ready["applicationId"].as_str().unwrap_or_default();
    let route = Routes::application_commands(application_id);
    let commands: Vec<Value> = COMMANDS.iter().map(|command| command.data()).collect();
    request(Method::PUT, &route, |request| request.json(&commands)).await?;

    let bot_name = ready["user"]["globalName"].as_str().unwrap_or("Your bot");
    println!("{bot_name} is online");
    Ok(())
}

async fn answer(interaction: &Value) -> BotResult {
    let kind: InteractionType = serde_json::from_value(interaction["type"].clone())?;
    if kind != InteractionType::Command {
        return Ok(());
    }

    let name = &interaction["command"]["name"];
    let Some(command) = COMMANDS
        .iter()
        .find(|command| command.data()["name"] == *name)
    else {
        return Ok(());
    };
    if let Err(error) = command.run(interaction).await {
        eprintln!("{error}");
        let body = json!({
            "content": "Something went wrong.",
            "flags": MessageFlags::EPHEMERAL
        });
        reply(interaction, body).await?;
    }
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
