const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const ytdl = require('ytdl-core');
const { joinVoiceChannel, createAudioPlayer, createAudioResource, entersState, StreamType, AudioPlayerStatus } = require('@discordjs/voice');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('play')
        .setDescription('Play a song from YouTube')
        .addStringOption(option =>
            option.setName('query')
                .setDescription('YouTube URL or search query')
                .setRequired(true)),
    async execute(interaction, client) {
        const query = interaction.options.getString('query');
        const voiceChannel = interaction.member.voice.channel;
        if (!voiceChannel) {
            return interaction.reply({ content: 'You need to be in a voice channel to play music!', ephemeral: true });
        }

        const permissions = voiceChannel.permissionsFor(interaction.client.user);
        if (!permissions.has(PermissionFlagsBits.Connect) || !permissions.has(PermissionFlagsBits.Speak)) {
            return interaction.reply({ content: 'I need permission to join and speak in your voice channel!', ephemeral: true });
        }

        await interaction.deferReply();

        let url = query;
        if (!url.startsWith('http')) {
            // Simple search using ytdl-core? Not built-in. We'll just treat as URL; for simplicity, we require URL.
            return interaction.editReply({ content: 'Please provide a valid YouTube URL.' });
        }

        // Validate YouTube URL
        if (!ytdl.validateURL(url)) {
            return interaction.editReply({ content: 'Invalid YouTube URL.' });
        }

        const serverQueue = client.queue.get(interaction.guild.id);
        const songInfo = await ytdl.getInfo(url);
        const song = {
            title: songInfo.videoDetails.title,
            url: songInfo.videoDetails.video_url,
        };

        if (!serverQueue) {
            const queueConstruct = {
                textChannel: interaction.channel,
                voiceChannel: voiceChannel,
                connection: null,
                songs: [],
                volume: 5,
                playing: true,
                player: null,
            };

            client.queue.set(interaction.guild.id, queueConstruct);
            queueConstruct.songs.push(song);

            try {
                const connection = joinVoiceChannel({
                    channelId: voiceChannel.id,
                    guildId: interaction.guild.id,
                    adapterCreator: interaction.guild.voiceAdapterCreator,
                });

                queueConstruct.connection = connection;
                playSong(interaction.guild, queueConstruct.songs[0], client);
            } catch (err) {
                console.error(err);
                client.queue.delete(interaction.guild.id);
                return interaction.editReply({ content: 'There was an error connecting to the voice channel!' });
            }
        } else {
            serverQueue.songs.push(song);
            return interaction.editReply({ content: `✅ **${song.title}** added to queue!` });
        }
    },
};

async function playSong(guild, song, client) {
    const queue = client.queue.get(guild.id);
    if (!song) {
        queue.voiceChannel.leave();
        client.queue.delete(guild.id);
        return;
    }

    const stream = ytdl(song.url, { filter: 'audioonly' });
    const player = createAudioPlayer();
    const resource = createAudioResource(stream, { inputType: StreamType.Arbitrary });

    player.play(resource);
    queue.connection.subscribe(player);
    queue.player = player;

    player.on('stateChange', (oldState, newState) => {
        if (newState.status === AudioPlayerStatus.Idle && oldState.status !== AudioPlayerStatus.Idle) {
            // Song finished, play next
            queue.songs.shift();
            if (queue.songs[0]) {
                playSong(guild, queue.songs[0], client);
            } else {
                // Queue empty
                queue.voiceChannel.leave();
                client.queue.delete(guild.id);
            }
        }
    });

    player.on('error', error => {
        console.error(error);
        queue.textChannel.send({ content: `Error playing song: ${error.message}` });
        queue.songs.shift();
        if (queue.songs[0]) {
            playSong(guild, queue.songs[0], client);
        }
    });

    queue.textChannel.send({ content: `🎶 Now playing: **${song.title}**` });
}