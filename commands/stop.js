const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('stop')
        .setDescription('Stop the music and clear the queue')
        .setDefaultMemberPermissions(PermissionFlagsBits.Connect),
    async execute(interaction) {
        const queue = interaction.client.queue.get(interaction.guild.id);
        if (!queue) {
            return interaction.reply({ content: 'There is no queue.', ephemeral: true });
        }
        if (!interaction.member.voice.channel) {
            return interaction.reply({ content: 'You need to be in a voice channel to use this command!', ephemeral: true });
        }
        queue.songs = [];
        if (queue.player) {
            queue.player.stop();
        }
        queue.voiceChannel.leave();
        interaction.client.queue.delete(interaction.guild.id);
        interaction.reply({ content: '⏹ Stopped the music and cleared the queue!' });
    },
};