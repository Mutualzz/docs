use std::fs;

use mutualzz_api_types::Routes;
use reqwest::{
    Method,
    header::{CONTENT_TYPE, HeaderMap},
    multipart::{Form, Part},
};

use crate::{api::request, gateway::BotResult};

pub async fn change_avatar() -> BotResult {
    let picture = fs::read("avatar.png")?;
    let headers = HeaderMap::from_iter([(CONTENT_TYPE, "image/png".parse()?)]);

    request(Method::PATCH, &Routes::current_user(), |request| {
        let part = Part::bytes(picture.clone())
            .file_name("avatar.png")
            .headers(headers.clone());
        request.multipart(Form::new().part("avatar", part))
    })
    .await?;
    Ok(())
}
