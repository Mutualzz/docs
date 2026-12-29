use mutualzz_api_types::Routes;
use reqwest::Method;
use serde_json::{Value, json};

use crate::{api::request, gateway::BotResult};

pub async fn answer_mention(message: &Value, bot_id: &str) -> BotResult {
    let mut mentions = message["mentions"].as_array().into_iter().flatten();
    let mentions_me = mentions.any(|mention| mention["id"] == bot_id);
    if message["authorId"] == bot_id || !mentions_me {
        return Ok(());
    }

    let channel_id = message["channelId"].as_str().unwrap_or_default();
    let route = Routes::channel_messages(channel_id);
    let body = json!({
        "content": "You called?",
        "repliedToId": message["id"],
        "mentionReply": false
    });
    request(Method::POST, &route, |request| request.json(&body)).await?;
    Ok(())
}
