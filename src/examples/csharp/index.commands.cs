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
    var commands = new JsonArray([.. CommandList.All.Select(command => command.Data)]);
    await Api.Request(
        HttpMethod.Put,
        Routes.ApplicationCommands((string)ready["applicationId"]!),
        commands);
    Console.WriteLine($"{ready["user"]!["globalName"]} is online");
}

async Task Answer(JsonNode interaction)
{
    if ((InteractionType)(int)interaction["type"]! != InteractionType.Command) return;

    var name = (string)interaction["command"]!["name"]!;
    var command = CommandList.All.FirstOrDefault(command => (string)command.Data["name"]! == name);
    if (command is null) return;

    try
    {
        await command.Run(interaction);
    }
    catch (Exception error)
    {
        Console.Error.WriteLine(error);
        await Interactions.Reply(interaction, new JsonObject
        {
            ["content"] = "Something went wrong.",
            ["flags"] = MessageFlags.Ephemeral.ToString("D"),
        });
    }
}
