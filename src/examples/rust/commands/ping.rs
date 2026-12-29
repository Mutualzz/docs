use async_trait::async_trait;
use serde_json::{Value, json};

use crate::{command::Command, gateway::BotResult, interactions::reply};

pub struct Ping;

#[async_trait]
impl Command for Ping {
    fn data(&self) -> Value {
        json!({ "name": "ping", "description": "Check that the bot works" })
    }

    async fn run(&self, interaction: &Value) -> BotResult {
        reply(interaction, json!({ "content": "Pong!" })).await
    }
}
