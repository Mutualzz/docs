using System.Text.Json.Nodes;

public interface ICommand
{
    JsonObject Data { get; }
    Task Run(JsonNode interaction);
}
