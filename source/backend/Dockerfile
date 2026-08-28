FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src

COPY CMS/Directory.Packages.props CMS/
COPY CMS/Sontam.Cms.csproj CMS/
RUN dotnet restore CMS/Sontam.Cms.csproj

COPY CMS/ CMS/
RUN dotnet publish CMS/Sontam.Cms.csproj --configuration Release --no-restore --output /app/publish

FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS runtime
WORKDIR /app
COPY --from=build /app/publish .

ENV ASPNETCORE_URLS=http://+:8080
ENV NativeMedia__RootPath=/data/media
EXPOSE 8080
VOLUME ["/data/media"]

ENTRYPOINT ["dotnet", "Sontam.Cms.dll"]
