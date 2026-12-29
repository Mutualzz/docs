using System.Text.Json.Nodes;
using Mutualzz.ApiTypes;

public static class Mentions
{
    public static async Task Answer(JsonNode message, string botId)
    {
        var mentions = message["mentions"]?.AsArray() ?? [];
        var mentionsMe = mentions.Any(mention => (string)mention!["id"]! == botId);
        if ((string)message["authorId"]! == botId || !mentionsMe) return;

        await Api.Request(
            HttpMethod.Post,
            Routes.ChannelMessages((string)message["channelId"]!),
            new JsonObject
            {
                ["content"] = "You called?",
                ["repliedToId"] = (string)message["id"]!,
                ["mentionReply"] = false,
            });
    }
}
