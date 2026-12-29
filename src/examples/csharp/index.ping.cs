using System.Text.Json.Nodes;
using Mutualzz.ApiTypes;

await Gateway.Connect(HandleEvent);

async Task HandleEvent(string name, JsonNode data)
{
    if (name == GatewayDispatchEvents.Ready) await RegisterCommands(data);
    if (name == GatewayDispatchEvents.InteractionCreate) await Answer(data);
}

async Task RegisterCommands(JsonNode ready)
{
    var commands = new JsonArray
    {
        new JsonObject { ["name"] = "ping", ["description"] = "Check that the bot works" },
    };
    await Api.Request(
        HttpMethod.Put,
        Routes.ApplicationCommands((string)ready["applicationId"]!),
        commands);
    Console.WriteLine($"{ready["user"]!["globalName"]} is online");
}

async Task Answer(JsonNode interaction)
{
    if ((InteractionType)(int)interaction["type"]! != InteractionType.Command) return;
    if ((string)interaction["command"]!["name"]! != "ping") return;

    var reply = new JsonObject { ["content"] = "Pong!" };
    await Api.Request(
        HttpMethod.Post,
        Routes.InteractionReplies((string)interaction["token"]!),
        reply);
}
