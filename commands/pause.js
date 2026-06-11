const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('pause')
        .setDescription('Pause the current song')
        .setDefaultMemberPermissions(PermissionFlagsBits.Connect),
    async execute(interaction) {
        const queue = interaction.client.queue.get(interaction.guild.id);
        if (!queue || !queue.player) {
            return interaction.reply({ content: 'There is nothing playing.', ephemeral: true });
        }
        if (!interaction.member.voice.channel) {
            return interaction.reply({ content: 'You need to be in a voice channel to use this command!', ephemeral: true });
        }
        queue.player.pause();
        interaction.reply({ content: '⏸ Paused the music!' });
    },
};