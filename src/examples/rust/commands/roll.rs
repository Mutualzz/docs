use async_trait::async_trait;
use mutualzz_api_types::ApplicationCommandOptionType;
use serde_json::{Value, json};

use crate::{
    command::Command,
    gateway::BotResult,
    interactions::{read_options, reply},
};

pub struct Roll;

#[async_trait]
impl Command for Roll {
    fn data(&self) -> Value {
        json!({
            "name": "roll",
            "description": "Roll a die",
            "options": [{
                "type": ApplicationCommandOptionType::Integer,
                "name": "sides",
                "description": "How many sides, 6 by default",
                "minValue": 2,
                "maxValue": 100
            }]
        })
    }

    async fn run(&self, interaction: &Value) -> BotResult {
        let sides = read_options(interaction)["sides"].as_u64().unwrap_or(6);
        let result = rand::random_range(1..=sides);
        let content = format!("You rolled {result} out of {sides}");
        reply(interaction, json!({ "content": content })).await
    }
}
