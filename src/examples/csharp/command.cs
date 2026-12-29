using System.Text.Json.Nodes;

public interface ICommand
{
    JsonObject Data { get; }
    Task Run(JsonNode interaction);
    Task Component(JsonNode interaction) => Task.CompletedTask;
    Task Modal(JsonNode interaction) => Task.CompletedTask;
    Task Autocomplete(JsonNode interaction) => Task.CompletedTask;
}
