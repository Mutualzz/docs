use async_trait::async_trait;
use mutualzz_api_types::{ButtonStyle, ComponentType};
use serde_json::{Value, json};

use crate::{
    command::Command,
    gateway::BotResult,
    interactions::{change_message, reply},
};

fn flip() -> Value {
    let side = if rand::random() { "Heads" } else { "Tails" };
    json!({
        "content": side,
        "components": [[{
            "type": ComponentType::Button,
            "style": ButtonStyle::Primary,
            "label": "Flip again",
            "customId": "coin:again"
        }]]
    })
}

pub struct Coin;

#[async_trait]
impl Command for Coin {
    fn data(&self) -> Value {
        json!({ "name": "coin", "description": "Flip a coin" })
    }

    async fn run(&self, interaction: &Value) -> BotResult {
        reply(interaction, flip()).await
    }

    async fn component(&self, interaction: &Value) -> BotResult {
        change_message(interaction, flip()).await
    }
}
