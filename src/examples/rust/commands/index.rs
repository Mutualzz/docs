mod ping;
mod roll;

use crate::command::Command;

pub static COMMANDS: &[&dyn Command] = &[&ping::Ping, &roll::Roll];
