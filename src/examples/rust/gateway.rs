use std::{env, error::Error, future::Future, time::Duration};

use futures_util::{SinkExt, StreamExt};
use mutualzz_api_types::{GATEWAY_URL, GatewayOpcodes};
use serde_json::{Value, json};
use tokio::time::{Instant, interval_at, sleep};
use tokio_tungstenite::{
    connect_async,
    tungstenite::{Message, client::IntoClientRequest},
};

const FINAL_CLOSE_CODES: [u16; 3] = [4004, 4009, 4010];

pub type BotResult<Output = ()> = Result<Output, Box<dyn Error + Send + Sync>>;

pub async fn connect<Handler, Handled>(handle_event: Handler) -> BotResult
where
    Handler: Fn(String, Value) -> Handled + Copy + Send + 'static,
    Handled: Future<Output = BotResult> + Send,
{
    loop {
        match listen(handle_event).await {
            Ok(Some(code)) if FINAL_CLOSE_CODES.contains(&code) => {
                return Err(format!("The gateway refused the bot ({code})").into());
            }
            Ok(_) => {}
            Err(error) => eprintln!("{error}"),
        }
        sleep(Duration::from_secs(5)).await;
    }
}

async fn listen<Handler, Handled>(handle_event: Handler) -> BotResult<Option<u16>>
where
    Handler: Fn(String, Value) -> Handled + Copy + Send + 'static,
    Handled: Future<Output = BotResult> + Send,
{
    let mut request =
        format!("{GATEWAY_URL}/?encoding=json&compress=none").into_client_request()?;
    request
        .headers_mut()
        .insert("user-agent", "my-first-bot".parse()?);
    let (mut socket, _) = connect_async(request).await?;

    let minute = Duration::from_secs(60);
    let mut heartbeat = interval_at(Instant::now() + minute, minute);

    loop {
        let message = tokio::select! {
            message = socket.next() => message,
            _ = heartbeat.tick() => {
                let payload = json!({ "op": GatewayOpcodes::Heartbeat });
                socket.send(Message::text(payload.to_string())).await?;
                continue;
            }
        };

        let payload: Value = match message {
            Some(Ok(message @ (Message::Text(_) | Message::Binary(_)))) => {
                serde_json::from_slice(&message.into_data())?
            }
            Some(Ok(Message::Close(frame))) => return Ok(frame.map(|frame| frame.code.into())),
            Some(Ok(_)) => continue,
            Some(Err(error)) => return Err(error.into()),
            None => return Ok(None),
        };
        let opcode: GatewayOpcodes = serde_json::from_value(payload["op"].clone())?;

        if opcode == GatewayOpcodes::Hello {
            let token = format!("Bot {}", env::var("BOT_TOKEN")?);
            let login = json!({ "op": GatewayOpcodes::Identify, "d": { "token": token } });
            socket.send(Message::text(login.to_string())).await?;

            let milliseconds = payload["d"]["heartbeatInterval"].as_u64().unwrap_or(30_000);
            let interval = Duration::from_millis(milliseconds);
            heartbeat = interval_at(Instant::now() + interval, interval);
        }

        if opcode == GatewayOpcodes::Dispatch {
            tokio::spawn(async move {
                let name = payload["t"].as_str().unwrap_or_default().to_string();
                if let Err(error) = handle_event(name, payload["d"].clone()).await {
                    eprintln!("{error}");
                }
            });
        }
    }
}
