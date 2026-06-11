require('dotenv').config();
const { Client, GatewayIntentBits, Collection, EmbedBuilder } = require('discord.js');
const ytdl = require('ytdl-core');
const ffmpeg = require('ffmpeg-static');

const client = new Client({ intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildVoiceStates, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent] });

client.commands = new Collection();
client.queue = new Map();

// Simple command handler
const fs = require('fs');
const path = require('path');

const commandsPath = path.join(__dirname, 'commands');
const commandFiles = fs.readdirSync(commandsPath).filter(file => file.endsWith('.js'));

for (const file of commandFiles) {
    const command = require(`./commands/${file}`);
    client.commands.set(command.data.name, command);
}

client.once('ready', () => {
    console.log(`Logged in as ${client.user.tag}`);
});

client.on('interactionCreate', async interaction => {
    if (!interaction.isChatInputCommand()) return;

    const command = client.commands.get(interaction.commandName);
    if (!command) return;

    try {
        await command.execute(interaction, client);
    } catch (error) {
        console.error(error);
        await interaction.reply({ content: 'There was an error while executing this command!', ephemeral: true });
    }
});

client.on('voiceStateUpdate', (oldState, newState) => {
    // Optional: auto leave when bot is alone
    const newVoiceChannel = newState.channelId;
    const oldVoiceChannel = oldState.channelId;

    if (newVoiceChannel === null && oldVoiceChannel !== null) {
        // User left a voice channel
        const guild = client.guilds.cache.get(newState.guildId);
        if (!guild) return;
        const botMember = guild.members.me;
        if (botMember.voice.channel && botMember.voice.channel.members.size === 1) {
            // Bot is alone
            const queue = client.queue.get(guild.id);
            if (queue) {
                queue.dispatcher.end();
                client.queue.delete(guild.id);
                botMember.voice.channel.leave();
            }
        }
    }
});

client.login(process.env.DISCORD_TOKEN);