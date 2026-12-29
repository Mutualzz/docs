use async_trait::async_trait;
use mutualzz_api_types::ApplicationCommandType;
use serde_json::{Value, json};

use crate::{command::Command, gateway::BotResult, interactions::reply};

pub struct UserInfo;

#[async_trait]
impl Command for UserInfo {
    fn data(&self) -> Value {
        json!({ "type": ApplicationCommandType::User, "name": "User Info" })
    }

    async fn run(&self, interaction: &Value) -> BotResult {
        let user = &interaction["command"]["targetUser"];
        let username = user["username"].as_str().unwrap_or_default();
        let id = user["id"].as_str().unwrap_or_default();
        reply(
            interaction,
            json!({ "content": format!("{username} has the ID {id}") }),
        )
        .await
    }
}

pub struct QuoteMessage;

#[async_trait]
impl Command for QuoteMessage {
    fn data(&self) -> Value {
        json!({ "type": ApplicationCommandType::Message, "name": "Quote Message" })
    }

    async fn run(&self, interaction: &Value) -> BotResult {
        let quote = match interaction["command"]["targetMessage"]["content"].as_str() {
            None | Some("") => "That message has no text".to_string(),
            Some(content) => format!("> {}", content.replace('\n', "\n> ")),
        };
        let content: String = quote.chars().take(2000).collect();
        reply(interaction, json!({ "content": content })).await
    }
}
