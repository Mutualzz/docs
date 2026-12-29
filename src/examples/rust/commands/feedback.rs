use async_trait::async_trait;
use mutualzz_api_types::{ComponentType, MessageFlags, ModalFieldStyle};
use serde_json::{Value, json};

use crate::{
    command::Command,
    gateway::BotResult,
    interactions::{open_modal, reply},
};

pub struct Feedback;

#[async_trait]
impl Command for Feedback {
    fn data(&self) -> Value {
        json!({ "name": "feedback", "description": "Tell us what you think" })
    }

    async fn run(&self, interaction: &Value) -> BotResult {
        let modal = json!({
            "customId": "feedback:send",
            "title": "Feedback",
            "fields": [{
                "type": ComponentType::TextInput,
                "style": ModalFieldStyle::Paragraph,
                "customId": "text",
                "label": "What should we change?",
                "maxLength": 1000
            }]
        });
        open_modal(interaction, modal).await
    }

    async fn modal(&self, interaction: &Value) -> BotResult {
        let mut fields = interaction["modal"]["values"]
            .as_array()
            .into_iter()
            .flatten();
        let Some(field) = fields.find(|field| field["customId"] == "text") else {
            return Ok(());
        };

        let username = interaction["user"]["username"].as_str().unwrap_or_default();
        println!(
            "{username}: {}",
            field["value"].as_str().unwrap_or_default()
        );
        let body = json!({
            "content": "Thanks, we got it.",
            "flags": MessageFlags::EPHEMERAL
        });
        reply(interaction, body).await
    }
}
