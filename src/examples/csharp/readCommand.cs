using System.Text.Json.Nodes;

public record ReadCommand(string Name, Dictionary<string, JsonNode> Options)
{
    public static ReadCommand From(JsonNode command)
    {
        var name = (string)command["name"]!;
        var values = new Dictionary<string, JsonNode>();

        foreach (var option in command["options"]!.AsArray())
        {
            if (option!["options"] is not null)
            {
                var inner = From(option);
                return inner with { Name = $"{name} {inner.Name}" };
            }
            values[(string)option["name"]!] = option["values"] ?? option["value"]!;
        }

        return new ReadCommand(name, values);
    }
}
