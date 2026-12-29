using System.IO.Compression;

message.Position = 0;
using var inflated = new ZLibStream(message, CompressionMode.Decompress);
return JsonNode.Parse(inflated);
