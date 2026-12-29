using System.Text.Json.Nodes;

public class Ping : ICommand
{
    public JsonObject Data => new()
    {
        ["name"] = "ping",
        ["description"] = "Check that the bot works",
    };

    public Task Run(JsonNode interaction) =>
        Interactions.Reply(interaction, new JsonObject { ["content"] = "Pong!" });
}
