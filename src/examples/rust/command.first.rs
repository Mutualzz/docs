use async_trait::async_trait;
use serde_json::Value;

use crate::gateway::BotResult;

#[async_trait]
pub trait Command: Sync {
    fn data(&self) -> Value;
    async fn run(&self, interaction: &Value) -> BotResult;
}
