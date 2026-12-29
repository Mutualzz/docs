use std::{fs, path::Path};

use mutualzz_api_types::Routes;
use reqwest::{
    Method,
    header::{CONTENT_TYPE, HeaderMap},
    multipart::{Form, Part},
};
use serde_json::Value;

use crate::{api::request, gateway::BotResult};

pub async fn send_file(
    channel_id: &str,
    content: &str,
    file: &str,
    content_type: &str,
) -> BotResult<Value> {
    let bytes = fs::read(file)?;
    let file_name = Path::new(file).file_name().unwrap_or_default();
    let headers = HeaderMap::from_iter([(CONTENT_TYPE, content_type.parse()?)]);

    let route = Routes::channel_messages(channel_id);
    request(Method::POST, &route, |request| {
        let attachment = Part::bytes(bytes.clone())
            .file_name(file_name.to_string_lossy().to_string())
            .headers(headers.clone());
        let form = Form::new()
            .text("content", content.to_string())
            .part("attachments", attachment);
        request.multipart(form)
    })
    .await
}
