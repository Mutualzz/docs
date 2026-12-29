using System.Text.Json.Nodes;
using Mutualzz.ApiTypes;

public static class Interactions
{
    public static Task Reply(JsonNode interaction, JsonObject body) =>
        Api.Request(HttpMethod.Post, Routes.InteractionReplies((string)interaction["token"]!), body);

    public static Task ChangeMessage(JsonNode interaction, JsonObject body) =>
        Api.Request(HttpMethod.Patch, Routes.InteractionMessage((string)interaction["token"]!), body);

    public static Task OpenModal(JsonNode interaction, JsonObject body) =>
        Api.Request(HttpMethod.Post, Routes.InteractionModal((string)interaction["token"]!), body);

    public static Dictionary<string, JsonNode> ReadOptions(JsonNode interaction)
    {
        var options = new Dictionary<string, JsonNode>();
        foreach (var option in interaction["command"]!["options"]?.AsArray() ?? [])
            if (option!["value"] is { } value)
                options[(string)option["name"]!] = value;
        return options;
    }
}
