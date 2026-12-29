using System.Net.Http.Headers;
using Mutualzz.ApiTypes;

public static class Avatar
{
    public static async Task Change()
    {
        var picture = new ByteArrayContent(await File.ReadAllBytesAsync("avatar.png"));
        picture.Headers.ContentType = new MediaTypeHeaderValue("image/png");

        var form = new MultipartFormDataContent { { picture, "avatar", "avatar.png" } };
        await Api.Request(HttpMethod.Patch, Routes.CurrentUser(), form);
    }
}
