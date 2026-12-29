use flate2::read::ZlibDecoder;

serde_json::from_reader(ZlibDecoder::new(&message.into_data()[..]))?
