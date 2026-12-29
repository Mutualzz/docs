using System.Net.Http.Headers;
using System.Text.Json.Nodes;
using Mutualzz.ApiTypes;

public static class Files
{
    public static async Task<JsonNode?> Send(
        string channelId, string content, string file, string type)
    {
        var attachment = new ByteArrayContent(await File.ReadAllBytesAsync(file));
        attachment.Headers.ContentType = new MediaTypeHeaderValue(type);

        var form = new MultipartFormDataContent
        {
            { new StringContent(content), "content" },
            { attachment, "attachments", Path.GetFileName(file) },
        };
        return await Api.Request(HttpMethod.Post, Routes.ChannelMessages(channelId), form);
    }
}
