using System.Text.Json.Nodes;
using Mutualzz.ApiTypes;

await Gateway.Connect(HandleEvent);

Task HandleEvent(string name, JsonNode data)
{
    if (name == GatewayDispatchEvents.Ready)
        Console.WriteLine($"{data["user"]!["globalName"]} is online");
    return Task.CompletedTask;
}
