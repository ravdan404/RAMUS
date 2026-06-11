# Discord Music Bot

A simple Discord music bot that can play YouTube audio, skip, pause, resume, stop, and view the queue.

## Features

- `/play <YouTube URL>` - Play a song from YouTube
- `/skip` - Skip the current song
- `/stop` - Stop music and clear queue
- `/pause` - Pause the current song
- `/resume` - Resume paused song
- `/queue` - Show the current queue

## Setup

1. Clone the repository
2. Install Node.js (v16 or higher)
3. Run `npm install` to install dependencies
4. Create a `.env` file with your Discord bot token:
   ```
   DISCORD_TOKEN=your_bot_token_here
   ```
5. Invite the bot to your server with the `applications.commands` and `bot` scopes, and ensure it has the following permissions:
   - Connect
   - Speak
   - Use Voice Activity
   - Send Messages
   - Embed Links
6. Start the bot with `npm start`

## Commands

All commands are slash commands.

- `/play <YouTube URL>`: Play a song from YouTube (provide a direct YouTube URL)
- `/skip`: Skip the currently playing song
- `/stop`: Stop the music and clear the queue
- `/pause`: Pause the currently playing song
- `/resume`: Resume a paused song
- `/queue`: View the current music queue (shows up to 10 songs)

## Notes

- The bot currently only accepts direct YouTube URLs. Search functionality is not implemented.
- Ensure FFmpeg is available via `ffmpeg-static` package.
- The bot will automatically leave the voice channel when the queue is empty.

## License

MIT