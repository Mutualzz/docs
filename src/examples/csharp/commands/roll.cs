using System.Text.Json.Nodes;
using Mutualzz.ApiTypes;

public class Roll : ICommand
{
    public JsonObject Data => new()
    {
        ["name"] = "roll",
        ["description"] = "Roll a die",
        ["options"] = new JsonArray
        {
            new JsonObject
            {
                ["type"] = (int)ApplicationCommandOptionType.Integer,
                ["name"] = "sides",
                ["description"] = "How many sides, 6 by default",
                ["minValue"] = 2,
                ["maxValue"] = 100,
            },
        },
    };

    public async Task Run(JsonNode interaction)
    {
        var options = Interactions.ReadOptions(interaction);
        var sides = options.TryGetValue("sides", out var value) ? (int)value : 6;
        var result = Random.Shared.Next(1, sides + 1);
        await Interactions.Reply(interaction, new JsonObject
        {
            ["content"] = $"You rolled {result} out of {sides}",
        });
    }
}
