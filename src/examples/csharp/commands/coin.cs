using System.Text.Json.Nodes;
using Mutualzz.ApiTypes;

public class Coin : ICommand
{
    public JsonObject Data => new()
    {
        ["name"] = "coin",
        ["description"] = "Flip a coin",
    };

    public Task Run(JsonNode interaction) => Interactions.Reply(interaction, Flip());

    public Task Component(JsonNode interaction) => Interactions.ChangeMessage(interaction, Flip());

    private static JsonObject Flip() => new()
    {
        ["content"] = Random.Shared.Next(2) == 0 ? "Heads" : "Tails",
        ["components"] = new JsonArray
        {
            new JsonArray
            {
                new JsonObject
                {
                    ["type"] = (int)ComponentType.Button,
                    ["style"] = (int)ButtonStyle.Primary,
                    ["label"] = "Flip again",
                    ["customId"] = "coin:again",
                },
            },
        },
    };
}
