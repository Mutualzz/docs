static BOT_ID: OnceLock<String> = OnceLock::new();

async fn handle_event(name: String, data: Value) -> BotResult {
    match name.as_str() {
        GatewayDispatchEvents::READY => {
            let bot_id = data["user"]["id"].as_str().unwrap_or_default();
            BOT_ID.get_or_init(|| bot_id.to_string());
            register_commands(&data).await
        }
        GatewayDispatchEvents::MESSAGE_CREATE => match BOT_ID.get() {
            Some(bot_id) => answer_mention(&data, bot_id).await,
            None => Ok(()),
        },
        GatewayDispatchEvents::INTERACTION_CREATE => answer(&data).await,
        _ => Ok(()),
    }
}
