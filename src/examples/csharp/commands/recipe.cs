using System.Text.Json.Nodes;
using Mutualzz.ApiTypes;

public class Recipe : ICommand
{
    private static readonly Dictionary<string, int> CookingMinutes = new()
    {
        ["Pancakes"] = 20,
        ["Pan Pizza"] = 45,
        ["Lasagna"] = 90,
        ["Tomato Soup"] = 30,
    };

    public JsonObject Data => new()
    {
        ["name"] = "recipe",
        ["description"] = "Look up a recipe",
        ["options"] = new JsonArray
        {
            new JsonObject
            {
                ["type"] = (int)ApplicationCommandOptionType.String,
                ["name"] = "dish",
                ["description"] = "Which dish",
                ["required"] = true,
                ["autocomplete"] = true,
            },
        },
    };

    public async Task Autocomplete(JsonNode interaction)
    {
        var options = Interactions.ReadOptions(interaction);
        var text = options.TryGetValue("dish", out var value) ? (string)value! : "";
        var choices = CookingMinutes.Keys
            .Where(dish => dish.Contains(text, StringComparison.OrdinalIgnoreCase))
            .Take(25)
            .Select(dish => new JsonObject { ["name"] = dish, ["value"] = dish });

        await Api.Request(
            HttpMethod.Post,
            Routes.InteractionChoices((string)interaction["token"]!),
            new JsonObject { ["choices"] = new JsonArray([.. choices]) });
    }

    public async Task Run(JsonNode interaction)
    {
        var dish = (string)Interactions.ReadOptions(interaction)["dish"]!;
        await Interactions.Reply(interaction, new JsonObject
        {
            ["content"] = CookingMinutes.TryGetValue(dish, out var minutes)
                ? $"{dish} takes {minutes} minutes"
                : "I don't know that dish",
        });
    }
}
