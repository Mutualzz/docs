using System.Net.WebSockets;
using System.Text;
using System.Text.Json.Nodes;
using Mutualzz.ApiTypes;

public static class Gateway
{
    private const string Address =
        $"{ApiConstants.GatewayURL}/?encoding=json&compress=none";
    private static readonly int[] FinalCloseCodes = [4004, 4009, 4010];

    private static string? sessionId;
    private static int lastSequence;

    public static async Task Connect(Func<string, JsonNode, Task> handleEvent)
    {
        while (true)
        {
            try
            {
                await Listen(handleEvent);
            }
            catch (Exception error) when (error is WebSocketException or OperationCanceledException)
            {
                Console.Error.WriteLine(error.Message);
            }

            await Task.Delay(TimeSpan.FromSeconds(5));
        }
    }

    private static async Task Listen(Func<string, JsonNode, Task> handleEvent)
    {
        using var socket = new ClientWebSocket();
        using var closed = new CancellationTokenSource();
        socket.Options.SetRequestHeader("User-Agent", "my-first-bot");
        await socket.ConnectAsync(new Uri(Address), CancellationToken.None);
        var heartbeat = new Heartbeat();

        try
        {
            while (await Receive(socket) is { } payload)
            {
                var opcode = (GatewayOpcodes)(int)payload["op"]!;

                if (opcode == GatewayOpcodes.InvalidSession) sessionId = null;
                if (opcode == GatewayOpcodes.HeartbeatAck) heartbeat.Answered = true;

                if (opcode == GatewayOpcodes.Hello)
                {
                    await Send(socket, CreateLogin());
                    var interval = (int)payload["d"]!["heartbeatInterval"]!;
                    _ = SendHeartbeats(socket, heartbeat, interval, closed.Token);
                }

                if (opcode == GatewayOpcodes.Dispatch)
                {
                    var name = (string)payload["t"]!;
                    if (name == GatewayDispatchEvents.Ready)
                    {
                        sessionId = (string)payload["d"]!["sessionId"]!;
                        lastSequence = 0;
                    }
                    lastSequence = Math.Max(lastSequence, (int)payload["s"]!);
                    _ = Handle(handleEvent, name, payload["d"]!);
                }
            }
        }
        finally
        {
            closed.Cancel();
        }

        var code = (int?)socket.CloseStatus ?? 0;
        if (FinalCloseCodes.Contains(code))
        {
            Console.Error.WriteLine($"The gateway refused the bot ({code})");
            Environment.Exit(1);
        }
    }

    private static JsonObject CreateLogin()
    {
        var data = new JsonObject
        {
            ["token"] = $"Bot {Environment.GetEnvironmentVariable("BOT_TOKEN")}",
        };
        if (sessionId is null)
            return new JsonObject { ["op"] = (int)GatewayOpcodes.Identify, ["d"] = data };

        data["sessionId"] = sessionId;
        data["seq"] = lastSequence;
        return new JsonObject { ["op"] = (int)GatewayOpcodes.Resume, ["d"] = data };
    }

    private static async Task Handle(
        Func<string, JsonNode, Task> handleEvent, string name, JsonNode data)
    {
        try
        {
            await handleEvent(name, data);
        }
        catch (Exception error)
        {
            Console.Error.WriteLine(error);
        }
    }

    private static async Task SendHeartbeats(
        ClientWebSocket socket, Heartbeat heartbeat, int interval, CancellationToken closed)
    {
        try
        {
            while (true)
            {
                await Task.Delay(interval, closed);
                if (!heartbeat.Answered)
                {
                    socket.Abort();
                    return;
                }
                heartbeat.Answered = false;
                await Send(socket, new JsonObject { ["op"] = (int)GatewayOpcodes.Heartbeat });
            }
        }
        catch (Exception error) when (error is OperationCanceledException or WebSocketException)
        {
        }
    }

    private static async Task Send(ClientWebSocket socket, JsonObject payload) =>
        await socket.SendAsync(
            Encoding.UTF8.GetBytes(payload.ToJsonString()),
            WebSocketMessageType.Text,
            true,
            CancellationToken.None);

    private static async Task<JsonNode?> Receive(ClientWebSocket socket)
    {
        var buffer = new byte[16 * 1024];
        using var message = new MemoryStream();

        while (true)
        {
            var part = await socket.ReceiveAsync(buffer, CancellationToken.None);
            if (part.MessageType == WebSocketMessageType.Close) return null;

            message.Write(buffer, 0, part.Count);
            if (part.EndOfMessage) return JsonNode.Parse(message.ToArray());
        }
    }

    private sealed class Heartbeat
    {
        public volatile bool Answered = true;
    }
}
