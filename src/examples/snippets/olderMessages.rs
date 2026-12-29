let messages = Routes::channel_messages(channel_id);
let route = format!("{messages}?limit=100&before={oldest_id}");
let older = request(Method::GET, &route, |request| request).await?;
