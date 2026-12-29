using Mutualzz.Rpc;

using var rpc = new MutualzzRpc(new MutualzzRpcOptions
{
    ClientId = "YOUR_APPLICATION_ID",
});

await rpc.ConnectAsync();
await rpc.SetActivityAsync(new RpcActivity
{
    Name = "My Game",
    Details = "Level 3",
    State = "Exploring the caves",
    Timestamps = new RpcTimestamps { Start = DateTimeOffset.UtcNow.ToUnixTimeMilliseconds() },
});

Console.WriteLine("Your activity is showing. Press Enter to stop.");
Console.ReadLine();
