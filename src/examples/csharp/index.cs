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

ICommand? FindCommand(JsonNode name) =>
    CommandList.All.FirstOrDefault(command => (string)command.Data["name"]! == (string)name!);

ICommand? FindOwner(JsonNode customId) => FindCommand(((string)customId!).Split(':')[0]);

Task? RunCommand(JsonNode interaction) => (InteractionType)(int)interaction["type"]! switch
{
    InteractionType.Command =>
        FindCommand(interaction["command"]!["name"]!)?.Run(interaction),
    InteractionType.Autocomplete =>
        FindCommand(interaction["command"]!["name"]!)?.Autocomplete(interaction),
    InteractionType.Component =>
        FindOwner(interaction["component"]!["customId"]!)?.Component(interaction),
    InteractionType.Modal =>
        FindOwner(interaction["modal"]!["customId"]!)?.Modal(interaction),
    _ => null,
};

async Task Answer(JsonNode interaction)
{
    try
    {
        await (RunCommand(interaction) ?? Task.CompletedTask);
    }
    catch (Exception error)
    {
        Console.Error.WriteLine(error);
        if ((InteractionType)(int)interaction["type"]! == InteractionType.Autocomplete) return;
        await Interactions.Reply(interaction, new JsonObject
        {
            ["content"] = "Something went wrong.",
            ["flags"] = MessageFlags.Ephemeral.ToString("D"),
        });
    }
}
