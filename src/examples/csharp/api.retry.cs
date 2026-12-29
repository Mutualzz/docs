using System.Net.Http.Headers;
using System.Text;
using System.Text.Json.Nodes;
using Mutualzz.ApiTypes;

public class RequestException(int status, string message) : Exception($"{status}: {message}")
{
    public int Status { get; } = status;
}

public static class Api
{
    private static readonly HttpClient Client = CreateClient();

    public static Task<JsonNode?> Request(HttpMethod method, string route, JsonNode body) =>
        Request(
            method,
            route,
            new StringContent(body.ToJsonString(), Encoding.UTF8, "application/json"));

    public static async Task<JsonNode?> Request(
        HttpMethod method, string route, HttpContent? content = null, int triesLeft = 3)
    {
        var request = new HttpRequestMessage(method, ApiConstants.APIBaseURL + route) { Content = content };
        using var response = await Client.SendAsync(request);

        var wait = response.Headers.RetryAfter?.Delta;
        if ((int)response.StatusCode == 429 && wait is not null && triesLeft > 0)
        {
            await Task.Delay(wait.Value);
            return await Request(method, route, content, triesLeft - 1);
        }

        var text = await response.Content.ReadAsStringAsync();
        if (!response.IsSuccessStatusCode)
            throw new RequestException((int)response.StatusCode, text);
        return text == "" ? null : JsonNode.Parse(text);
    }

    private static HttpClient CreateClient()
    {
        var token = Environment.GetEnvironmentVariable("BOT_TOKEN");
        var client = new HttpClient();
        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bot", token);
        client.DefaultRequestHeaders.UserAgent.ParseAdd("my-first-bot");
        return client;
    }
}
