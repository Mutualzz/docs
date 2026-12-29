await rpc.SetActivityAsync(new RpcActivity
{
    Name = "My Game",
    Details = "Level 3",
    Assets = new RpcAssets
    {
        LargeImageUrl = "https://example.com/maps/caves.png",
        LargeText = "The caves",
        SmallImageUrl = "https://example.com/classes/wizard.png",
        SmallText = "Wizard",
    },
});
