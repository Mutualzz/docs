using System.Text.Json.Nodes;
using Mutualzz.ApiTypes;

public class Feedback : ICommand
{
    public JsonObject Data => new()
    {
        ["name"] = "feedback",
        ["description"] = "Tell us what you think",
    };

    public Task Run(JsonNode interaction) =>
        Interactions.OpenModal(interaction, new JsonObject
        {
            ["customId"] = "feedback:send",
            ["title"] = "Feedback",
            ["fields"] = new JsonArray
            {
                new JsonObject
                {
                    ["type"] = (int)ComponentType.TextInput,
                    ["style"] = (int)ModalFieldStyle.Paragraph,
                    ["customId"] = "text",
                    ["label"] = "What should we change?",
                    ["maxLength"] = 1000,
                },
            },
        });

    public async Task Modal(JsonNode interaction)
    {
        var field = interaction["modal"]!["values"]!.AsArray()
            .FirstOrDefault(field => (string)field!["customId"]! == "text");
        if (field is null) return;

        Console.WriteLine($"{interaction["user"]!["username"]}: {field["value"]}");
        await Interactions.Reply(interaction, new JsonObject
        {
            ["content"] = "Thanks, we got it.",
            ["flags"] = MessageFlags.Ephemeral.ToString("D"),
        });
    }
}
