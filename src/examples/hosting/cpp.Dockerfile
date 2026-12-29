FROM debian:trixie AS build
RUN apt-get update && apt-get install -y build-essential ca-certificates cmake git libssl-dev zlib1g-dev
WORKDIR /app
COPY CMakeLists.txt ./
COPY src ./src
RUN cmake -B build -DCMAKE_BUILD_TYPE=Release && cmake --build build

FROM debian:trixie-slim
RUN apt-get update && apt-get install -y ca-certificates libssl3t64 libstdc++6 zlib1g
COPY --from=build /app/build/bot /usr/local/bin/bot
USER nobody
CMD ["bot"]
