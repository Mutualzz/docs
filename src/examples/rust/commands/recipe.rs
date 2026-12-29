use async_trait::async_trait;
use mutualzz_api_types::{ApplicationCommandOptionType, Routes};
use reqwest::Method;
use serde_json::{Value, json};

use crate::{
    api::request,
    command::Command,
    gateway::BotResult,
    interactions::{read_options, reply},
};

const COOKING_MINUTES: [(&str, u32); 4] = [
    ("Pancakes", 20),
    ("Pan Pizza", 45),
    ("Lasagna", 90),
    ("Tomato Soup", 30),
];

pub struct Recipe;

#[async_trait]
impl Command for Recipe {
    fn data(&self) -> Value {
        json!({
            "name": "recipe",
            "description": "Look up a recipe",
            "options": [{
                "type": ApplicationCommandOptionType::String,
                "name": "dish",
                "description": "Which dish",
                "required": true,
                "autocomplete": true
            }]
        })
    }

    async fn autocomplete(&self, interaction: &Value) -> BotResult {
        let options = read_options(interaction);
        let text = options["dish"].as_str().unwrap_or_default().to_lowercase();
        let choices: Vec<Value> = COOKING_MINUTES
            .iter()
            .filter(|(dish, _)| dish.to_lowercase().contains(&text))
            .take(25)
            .map(|(dish, _)| json!({ "name": dish, "value": dish }))
            .collect();

        let token = interaction["token"].as_str().unwrap_or_default();
        let route = Routes::interaction_choices(token);
        let body = json!({ "choices": choices });
        request(Method::POST, &route, |request| request.json(&body)).await?;
        Ok(())
    }

    async fn run(&self, interaction: &Value) -> BotResult {
        let options = read_options(interaction);
        let found = COOKING_MINUTES
            .iter()
            .find(|(dish, _)| options["dish"] == *dish);
        let content = match found {
            Some((dish, minutes)) => format!("{dish} takes {minutes} minutes"),
            None => "I don't know that dish".to_string(),
        };
        reply(interaction, json!({ "content": content })).await
    }
}
