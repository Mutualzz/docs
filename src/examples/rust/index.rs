mod api;
mod command;
mod commands;
mod gateway;
mod interactions;

use api::request;
use command::Command;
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

fn find_command(name: &str) -> Option<&'static dyn Command> {
    COMMANDS
        .iter()
        .copied()
        .find(|command| command.data()["name"] == name)
}

async fn run_command(kind: InteractionType, interaction: &Value) -> BotResult {
    let name = match kind {
        InteractionType::Component => &interaction["component"]["customId"],
        InteractionType::Modal => &interaction["modal"]["customId"],
        _ => &interaction["command"]["name"],
    };
    let owner = name.as_str().and_then(|name| name.split(':').next());
    let Some(command) = owner.and_then(find_command) else {
        return Ok(());
    };

    match kind {
        InteractionType::Command => command.run(interaction).await,
        InteractionType::Component => command.component(interaction).await,
        InteractionType::Modal => command.modal(interaction).await,
        InteractionType::Autocomplete => command.autocomplete(interaction).await,
        _ => Ok(()),
    }
}

async fn answer(interaction: &Value) -> BotResult {
    let kind: InteractionType = serde_json::from_value(interaction["type"].clone())?;
    let Err(error) = run_command(kind, interaction).await else {
        return Ok(());
    };
    eprintln!("{error}");
    if kind == InteractionType::Autocomplete {
        return Ok(());
    }

    let body = json!({
        "content": "Something went wrong.",
        "flags": MessageFlags::EPHEMERAL
    });
    reply(interaction, body).await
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
