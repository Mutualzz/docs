var botId = "";

await Gateway.Connect(HandleEvent);

async Task HandleEvent(string name, JsonNode data)
{
    if (name == GatewayDispatchEvents.Ready)
    {
        botId = (string)data["user"]!["id"]!;
        await RegisterCommands(data);
    }
    if (name == GatewayDispatchEvents.MessageCreate) await Mentions.Answer(data, botId);
    if (name == GatewayDispatchEvents.InteractionCreate) await Answer(data);
}
