FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /app
COPY my-first-bot.csproj *.cs ./
COPY Commands ./Commands
RUN dotnet publish -c Release -o publish

FROM mcr.microsoft.com/dotnet/runtime:10.0
COPY --from=build /app/publish /app
USER app
CMD ["dotnet", "/app/my-first-bot.dll"]
