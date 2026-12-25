/*
 * SRM simulator - embed helper (runs on the WordPress page, not inside the iframe).
 * - Sets each iframe's height to the height of its content.
 * - Scrolls the page to the top of the simulator when the visitor changes step.
 * - Tells the simulator which part of the page is visible, so pop-ups stay on screen.
 */
(function () {
    'use strict';

    function frames() {
        return Array.prototype.slice.call(document.querySelectorAll('iframe.srm-simulator-frame'));
    }

    function frameFor(source) {
        var list = frames();
        for (var i = 0; i < list.length; i++) {
            if (list[i].contentWindow === source) {
                return list[i];
            }
        }
        return null;
    }

    function sendView(frame) {
        if (!frame.contentWindow) {
            return;
        }
        var r = frame.getBoundingClientRect();
        var top = Math.max(0, -r.top);
        var visible = Math.min(window.innerHeight, r.bottom) - Math.max(0, r.top);
        frame.contentWindow.postMessage(
            { srmSim: 'view', top: top, height: Math.max(0, visible) },
            window.location.origin
        );
    }

    function sendAll() {
        frames().forEach(sendView);
    }

    window.addEventListener('message', function (e) {
        // The simulator is served from this same site; ignore anything else.
        if (e.origin !== window.location.origin || !e.data || typeof e.data.srmSim !== 'string') {
            return;
        }
        var frame = frameFor(e.source);
        if (!frame) {
            return;
        }
        if (e.data.srmSim === 'height' && e.data.height > 0) {
            frame.style.height = Math.ceil(e.data.height) + 'px';
            sendView(frame);
        }
        if (e.data.srmSim === 'scrollTop') {
            var top = frame.getBoundingClientRect().top + window.pageYOffset - 20;
            window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
        }
    });

    window.addEventListener('scroll', sendAll, { passive: true });
    window.addEventListener('resize', sendAll);
    document.addEventListener('DOMContentLoaded', function () {
        frames().forEach(function (f) {
            f.addEventListener('load', function () { sendView(f); });
        });
        sendAll();
    });
})();
