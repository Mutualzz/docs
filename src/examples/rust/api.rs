use std::{env, error::Error, fmt, sync::LazyLock};

use mutualzz_api_types::API_BASE_URL;
use reqwest::{Client, Method, RequestBuilder, StatusCode, header};
use serde_json::Value;

use crate::gateway::BotResult;

static CLIENT: LazyLock<Client> = LazyLock::new(Client::new);

#[derive(Debug)]
pub struct RequestError {
    pub status: StatusCode,
    pub message: String,
}

impl fmt::Display for RequestError {
    fn fmt(&self, formatter: &mut fmt::Formatter) -> fmt::Result {
        write!(formatter, "{}: {}", self.status, self.message)
    }
}

impl Error for RequestError {}

pub async fn request(
    method: Method,
    route: &str,
    add_body: impl Fn(RequestBuilder) -> RequestBuilder,
) -> BotResult<Value> {
    let request = CLIENT
        .request(method, format!("{API_BASE_URL}{route}"))
        .header(
            header::AUTHORIZATION,
            format!("Bot {}", env::var("BOT_TOKEN")?),
        )
        .header(header::USER_AGENT, "my-first-bot");
    let response = add_body(request).send().await?;

    let status = response.status();
    let message = response.text().await?;
    if !status.is_success() {
        return Err(RequestError { status, message }.into());
    }
    if message.is_empty() {
        return Ok(Value::Null);
    }
    Ok(serde_json::from_str(&message)?)
}
