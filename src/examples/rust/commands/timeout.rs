use async_trait::async_trait;
use chrono::{TimeDelta, Utc};
use mutualzz_api_types::{
    ApplicationCommandOptionType, ApplicationIntegrationType, MessageFlags, PermissionFlags, Routes,
};
use reqwest::{Method, StatusCode};
use serde_json::{Value, json};

use crate::{
    api::{RequestError, request},
    command::Command,
    gateway::BotResult,
    interactions::{read_options, reply},
};

async fn time_out(space_id: &str, user_id: &str, minutes: i64) -> BotResult<String> {
    let route = Routes::space_member_timeout(space_id, user_id);
    let body = json!({ "timeoutUntil": Utc::now() + TimeDelta::minutes(minutes) });

    let Err(error) = request(Method::PATCH, &route, |request| request.json(&body)).await else {
        return Ok(format!("<@{user_id}> can talk again in {minutes} minutes."));
    };
    match error.downcast_ref::<RequestError>() {
        Some(RequestError {
            status: StatusCode::FORBIDDEN,
            ..
        }) => Ok(
            "I can't time out that person. Check that I have the Moderate Members \
             permission and that my role is above theirs."
                .to_string(),
        ),
        _ => Err(error),
    }
}

pub struct Timeout;

#[async_trait]
impl Command for Timeout {
    fn data(&self) -> Value {
        json!({
            "name": "timeout",
            "description": "Time someone out",
            "defaultPermissions": PermissionFlags::MODERATE_MEMBERS,
            "integrationTypes": [ApplicationIntegrationType::SpaceInstall],
            "options": [
                {
                    "type": ApplicationCommandOptionType::User,
                    "name": "who",
                    "description": "Who",
                    "required": true
                },
                {
                    "type": ApplicationCommandOptionType::Integer,
                    "name": "minutes",
                    "description": "For how long, 10 minutes by default",
                    "minValue": 1,
                    "maxValue": 1440
                }
            ]
        })
    }

    async fn run(&self, interaction: &Value) -> BotResult {
        let space_id = interaction["spaceId"].as_str().unwrap_or_default();
        let options = read_options(interaction);
        let who = options["who"].as_str().unwrap_or_default();
        let minutes = options["minutes"].as_i64().unwrap_or(10);

        let body = json!({
            "content": time_out(space_id, who, minutes).await?,
            "flags": MessageFlags::EPHEMERAL
        });
        reply(interaction, body).await
    }
}
