const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('queue')
        .setDescription('Show the current music queue')
        .setDefaultMemberPermissions(PermissionFlagsBits.Connect),
    async execute(interaction) {
        const queue = interaction.client.queue.get(interaction.guild.id);
        if (!queue || queue.songs.length === 0) {
            return interaction.reply({ content: 'The queue is empty.', ephemeral: true });
        }
        if (!interaction.member.voice.channel) {
            return interaction.reply({ content: 'You need to be in a voice channel to use this command!', ephemeral: true });
        }
        const embed = new EmbedBuilder()
            .setTitle('Music Queue')
            .setColor('#0099ff');
        let description = '';
        for (let i = 0; i < queue.songs.length && i < 10; i++) {
            const song = queue.songs[i];
            description += `**${i + 1}.** ${song.title}\n`;
        }
        embed.setDescription(description);
        if (queue.songs.length > 10) {
            embed.setFooter({ text: `And ${queue.songs.length - 10} more...` });
        }
        interaction.reply({ embeds: [embed] });
    },
};