using System.Net.WebSockets;
using System.Text;
using System.Text.Json.Nodes;
using Mutualzz.ApiTypes;

public static class Gateway
{
    private const string Address =
        $"{ApiConstants.GatewayURL}/?encoding=json&compress=none";
    private static readonly int[] FinalCloseCodes = [4004, 4009, 4010];

    public static async Task Connect(Func<string, JsonNode, Task> handleEvent)
    {
        while (true)
        {
            try
            {
                await Listen(handleEvent);
            }
            catch (WebSocketException error)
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

        try
        {
            while (await Receive(socket) is { } payload)
            {
                var opcode = (GatewayOpcodes)(int)payload["op"]!;

                if (opcode == GatewayOpcodes.Hello)
                {
                    var token = $"Bot {Environment.GetEnvironmentVariable("BOT_TOKEN")}";
                    await Send(socket, new JsonObject
                    {
                        ["op"] = (int)GatewayOpcodes.Identify,
                        ["d"] = new JsonObject { ["token"] = token },
                    });
                    var interval = (int)payload["d"]!["heartbeatInterval"]!;
                    _ = SendHeartbeats(socket, interval, closed.Token);
                }

                if (opcode == GatewayOpcodes.Dispatch)
                    _ = Handle(handleEvent, (string)payload["t"]!, payload["d"]!);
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
        ClientWebSocket socket, int interval, CancellationToken closed)
    {
        try
        {
            while (true)
            {
                await Task.Delay(interval, closed);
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
}
