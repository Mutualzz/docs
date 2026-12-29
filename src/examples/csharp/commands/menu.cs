using System.Text.Json.Nodes;
using Mutualzz.ApiTypes;

public class UserInfo : ICommand
{
    public JsonObject Data => new()
    {
        ["type"] = (int)ApplicationCommandType.User,
        ["name"] = "User Info",
    };

    public async Task Run(JsonNode interaction)
    {
        var user = interaction["command"]!["targetUser"]!;
        await Interactions.Reply(interaction, new JsonObject
        {
            ["content"] = $"{user["username"]} has the ID {user["id"]}",
        });
    }
}

public class QuoteMessage : ICommand
{
    public JsonObject Data => new()
    {
        ["type"] = (int)ApplicationCommandType.Message,
        ["name"] = "Quote Message",
    };

    public async Task Run(JsonNode interaction)
    {
        var content = (string?)interaction["command"]!["targetMessage"]!["content"];
        var quote = string.IsNullOrEmpty(content)
            ? "That message has no text"
            : $"> {content.Replace("\n", "\n> ")}";
        await Interactions.Reply(interaction, new JsonObject
        {
            ["content"] = quote[..Math.Min(quote.Length, 2000)],
        });
    }
}
