mod gateway;

use gateway::{BotResult, connect};
use mutualzz_api_types::GatewayDispatchEvents;
use serde_json::Value;

async fn handle_event(name: String, data: Value) -> BotResult {
    if name == GatewayDispatchEvents::READY {
        let bot_name = data["user"]["globalName"].as_str().unwrap_or("Your bot");
        println!("{bot_name} is online");
    }
    Ok(())
}

#[tokio::main]
async fn main() -> BotResult {
    connect(handle_event).await
}
