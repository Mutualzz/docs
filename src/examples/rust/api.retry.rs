use std::{env, error::Error, fmt, sync::LazyLock, time::Duration};

use mutualzz_api_types::API_BASE_URL;
use reqwest::{Client, Method, RequestBuilder, StatusCode, header};
use serde_json::Value;
use tokio::time::sleep;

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
    let mut tries_left = 3;

    loop {
        let request = CLIENT
            .request(method.clone(), format!("{API_BASE_URL}{route}"))
            .header(
                header::AUTHORIZATION,
                format!("Bot {}", env::var("BOT_TOKEN")?),
            )
            .header(header::USER_AGENT, "my-first-bot");
        let response = add_body(request).send().await?;

        let status = response.status();
        let seconds_to_wait = response
            .headers()
            .get(header::RETRY_AFTER)
            .and_then(|value| value.to_str().ok()?.parse().ok());
        if let Some(seconds) = seconds_to_wait
            && status == StatusCode::TOO_MANY_REQUESTS
            && tries_left > 0
        {
            tries_left -= 1;
            sleep(Duration::from_secs(seconds)).await;
            continue;
        }

        let message = response.text().await?;
        if !status.is_success() {
            return Err(RequestError { status, message }.into());
        }
        if message.is_empty() {
            return Ok(Value::Null);
        }
        return Ok(serde_json::from_str(&message)?);
    }
}
