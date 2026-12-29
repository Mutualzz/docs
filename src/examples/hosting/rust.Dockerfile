FROM rust:trixie AS build
WORKDIR /app
COPY Cargo.toml Cargo.lock ./
COPY src ./src
RUN cargo build --release

FROM debian:trixie-slim
RUN apt-get update && apt-get install -y ca-certificates
COPY --from=build /app/target/release/my-first-bot /usr/local/bin/bot
USER nobody
CMD ["bot"]
