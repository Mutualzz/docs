use async_trait::async_trait;
use serde_json::Value;

use crate::gateway::BotResult;

#[async_trait]
pub trait Command: Sync {
    fn data(&self) -> Value;
    async fn run(&self, interaction: &Value) -> BotResult;

    async fn component(&self, _interaction: &Value) -> BotResult {
        Ok(())
    }

    async fn modal(&self, _interaction: &Value) -> BotResult {
        Ok(())
    }

    async fn autocomplete(&self, _interaction: &Value) -> BotResult {
        Ok(())
    }
}
