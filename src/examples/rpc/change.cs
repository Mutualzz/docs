await rpc.SetActivityAsync(new RpcActivity
{
    Name = "My Game",
    Details = "Level 4",
    State = "Fighting the dragon",
});

await rpc.ClearActivityAsync();
