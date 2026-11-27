/* Origen360 TB2: single source of truth for the About-The-Product and About-The-Team videos.
   To publish the team video later, set aboutTeam.youtubeId to the real 11-character YouTube ID. Nothing else changes. */
(function (root) {
    'use strict';
    var config = Object.freeze({
        aboutProduct: Object.freeze({
            youtubeId: '6W1tjjV5K4M',
            title: 'Origen360 Perú | Video About-the-Product',
            channel: 'Cristhian Paredes Ortega',
            // Verified through YouTube oEmbed on 2026-11-26 (title and channel). Duration and content still need a manual review.
            verifiedOn: '2026-11-26'
        }),
        aboutTeam: Object.freeze({
            youtubeId: 'rwd8CnueHS8', // enlace facilitado por el equipo el 2026-11-27
            title: 'Origen360 Perú | Video About-the-Team',
            channel: null,
            verifiedOn: null
        })
    });
    if (typeof module !== 'undefined' && module.exports) module.exports = config;
    else root.Origen360VideoConfig = config;
})(typeof window !== 'undefined' ? window : this);
