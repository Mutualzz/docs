using System.Text.Json.Nodes;
using Mutualzz.ApiTypes;

public class Timeout : ICommand
{
    public JsonObject Data => new()
    {
        ["name"] = "timeout",
        ["description"] = "Time someone out",
        ["defaultPermissions"] = PermissionFlags.ModerateMembers.ToString("D"),
        ["integrationTypes"] = new JsonArray { (int)ApplicationIntegrationType.SpaceInstall },
        ["options"] = new JsonArray
        {
            new JsonObject
            {
                ["type"] = (int)ApplicationCommandOptionType.User,
                ["name"] = "who",
                ["description"] = "Who",
                ["required"] = true,
            },
            new JsonObject
            {
                ["type"] = (int)ApplicationCommandOptionType.Integer,
                ["name"] = "minutes",
                ["description"] = "For how long, 10 minutes by default",
                ["minValue"] = 1,
                ["maxValue"] = 1440,
            },
        },
    };

    public async Task Run(JsonNode interaction)
    {
        var options = Interactions.ReadOptions(interaction);
        var minutes = options.TryGetValue("minutes", out var value) ? (int)value : 10;
        await Interactions.Reply(interaction, new JsonObject
        {
            ["content"] = await TimeOut(interaction["spaceId"]!, options["who"], minutes),
            ["flags"] = MessageFlags.Ephemeral.ToString("D"),
        });
    }

    private static async Task<string> TimeOut(JsonNode spaceId, JsonNode userId, int minutes)
    {
        var body = new JsonObject
        {
            ["timeoutUntil"] = DateTime.UtcNow.AddMinutes(minutes).ToString("O"),
        };

        try
        {
            await Api.Request(
                HttpMethod.Patch,
                Routes.SpaceMemberTimeout((string)spaceId!, (string)userId!),
                body);
            return $"<@{userId}> can talk again in {minutes} minutes.";
        }
        catch (RequestException error) when (error.Status == 403)
        {
            return "I can't time out that person. Check that I have the Moderate Members "
                + "permission and that my role is above theirs.";
        }
    }
}
