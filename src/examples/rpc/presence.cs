using Mutualzz.Rpc;

public static class Presence
{
    private static readonly MutualzzRpc Rpc = new(new MutualzzRpcOptions
    {
        ClientId = "YOUR_APPLICATION_ID",
    });

    private static volatile RpcActivity? _activity;

    public static void Show(RpcActivity? activity) => _activity = activity;

    public static async Task RunAsync()
    {
        RpcActivity? sentActivity = null;
        var sentAt = DateTime.MinValue;

        while (true)
        {
            var activity = _activity;
            var isOld = activity is not null && DateTime.UtcNow - sentAt > TimeSpan.FromMinutes(1);

            if (activity != sentActivity || isOld)
            {
                try
                {
                    await Rpc.SetActivityAsync(activity);
                    sentActivity = activity;
                    sentAt = DateTime.UtcNow;
                }
                catch
                {
                    Rpc.Disconnect();
                    sentActivity = null;
                }
            }

            await Task.Delay(TimeSpan.FromSeconds(5));
        }
    }
}
