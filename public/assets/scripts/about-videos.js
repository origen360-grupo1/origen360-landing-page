/* Origen360 TB2: renders the About-The-Product and About-The-Team video slots from video-config.js.
   Privacy-friendly facade: nothing is requested from YouTube until the visitor presses play. A slot without
   a video ID shows a clear "coming soon" state instead of a broken player. */
(function (root) {
    'use strict';
    var YOUTUBE_ID = /^[A-Za-z0-9_-]{11}$/;

    function isValidVideoId(id) { return typeof id === 'string' && YOUTUBE_ID.test(id); }
    function embedUrl(id) { return 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0'; }
    function watchUrl(id) { return 'https://www.youtube.com/watch?v=' + id; }

    var api = { isValidVideoId: isValidVideoId, embedUrl: embedUrl, watchUrl: watchUrl };
    if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }

    var d = root.document, config = root.Origen360VideoConfig;
    if (!config) return;

    function renderSlot(slot) {
        var key = slot.getAttribute('data-video-slot');
        var video = config[key];
        var frame = slot.querySelector('.about-video-frame');
        var status = slot.querySelector('.about-video-status');
        if (!video || !frame) return;
        frame.textContent = '';
        if (!isValidVideoId(video.youtubeId)) {
            slot.setAttribute('data-state', 'pending');
            var pending = d.createElement('div');
            pending.className = 'about-video-pending';
            pending.innerHTML = '<span class="about-video-pending-icon" aria-hidden="true">▶</span><p><strong>Video en preparación</strong><br>Este video aún no ha sido publicado. Aquí aparecerá cuando el equipo lo grabe.</p>';
            frame.appendChild(pending);
            if (status) status.textContent = 'Video pendiente de publicación.';
            return;
        }
        slot.setAttribute('data-state', 'ready');
        var play = d.createElement('button');
        play.type = 'button';
        play.className = 'about-video-play';
        play.setAttribute('aria-label', 'Reproducir video: ' + video.title);
        play.innerHTML = '<span class="about-video-play-icon" aria-hidden="true"></span><span class="about-video-play-text">Reproducir video</span>';
        play.addEventListener('click', function () {
            var iframe = d.createElement('iframe');
            iframe.src = embedUrl(video.youtubeId);
            iframe.title = video.title;
            iframe.loading = 'lazy';
            iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
            iframe.referrerPolicy = 'strict-origin-when-cross-origin';
            iframe.allowFullscreen = true;
            frame.textContent = '';
            frame.appendChild(iframe);
            slot.setAttribute('data-state', 'playing');
            if (status) status.textContent = 'Reproduciendo el video desde YouTube.';
            iframe.focus();
        });
        frame.appendChild(play);
        var link = slot.querySelector('.about-video-link');
        if (link) { link.href = watchUrl(video.youtubeId); link.hidden = false; }
    }

    Array.prototype.forEach.call(d.querySelectorAll('[data-video-slot]'), renderSlot);
})(typeof window !== 'undefined' ? window : this);
