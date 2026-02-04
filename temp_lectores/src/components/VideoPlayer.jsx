import React, { useRef, useEffect, useState, useImperativeHandle, forwardRef } from 'react';
import { getApiUrl } from '../utils/api';
import { fetch } from '../utils/mockFetch';
import { APP_CONSTANTS } from '../config/constants';

const VideoPlayer = forwardRef(({
    videos,
    currentIndex,
    onVideoEnd,
    isAnimating,
    animStage,
    fallbackContent
}, ref) => {
    const internalRef = useRef(null);
    const [videoCache, setVideoCache] = useState({});
    const [videoKey, setVideoKey] = useState(0);
    const stuckCounterRef = useRef(0);
    const lastTimeRef = useRef(0);

    // Expose internal video ref methods if needed
    useImperativeHandle(ref, () => ({
        load: () => internalRef.current?.load(),
        play: () => internalRef.current?.play(),
        pause: () => internalRef.current?.pause(),
        currentTime: (t) => { if (internalRef.current) internalRef.current.currentTime = t; }
    }));

    // Caching Logic
    useEffect(() => {
        const cacheVideos = async () => {
            const videosToCache = videos.filter(v => !videoCache[v.filename]);
            if (videosToCache.length === 0) return;

            console.log(`Caching ${videosToCache.length} new videos...`);

            const newCacheEntries = await Promise.all(videosToCache.map(async (v) => {
                try {
                    const res = await fetch(`${getApiUrl()}/api/media/stream/${v.filename}`);
                    const blob = await res.blob();
                    const url = URL.createObjectURL(blob);
                    return { [v.filename]: url };
                } catch (err) {
                    console.error(`Error caching video ${v.filename}:`, err);
                    return null;
                }
            }));

            const mergedEntries = newCacheEntries.reduce((acc, entry) => {
                if (entry) return { ...acc, ...entry };
                return acc;
            }, {});

            if (Object.keys(mergedEntries).length > 0) {
                setVideoCache(prev => ({ ...prev, ...mergedEntries }));
            }
        };

        cacheVideos();
    }, [videos, videoCache]);

    // Source Logic
    // Only play scan animation if we aren't in "Demo No-Video" mode (indicated by empty videos list)
    const currentVideoSrc = (isAnimating && videos.length > 0)
        ? './video-lectores.mp4'
        : (videos.length > 0 ? (videoCache[videos[currentIndex]?.filename] || `${getApiUrl()}/api/media/stream/${videos[currentIndex]?.filename}`) : null);

    // Manual Play Control for Animation
    useEffect(() => {
        if (animStage === 'falling' && internalRef.current) {
            internalRef.current.currentTime = 0;
            internalRef.current.play().catch(e => console.error(e));
        }
    }, [animStage]);

    useEffect(() => {
        if (animStage === 'idle' && internalRef.current) {
            internalRef.current.load();
            internalRef.current.play().catch(() => { });
        }
    }, [currentIndex, videos, animStage]);

    // Watchdog Logic
    useEffect(() => {
        const interval = setInterval(() => {
            if (animStage === 'idle' && internalRef.current && !internalRef.current.paused && videos.length > 0) {
                const currentTime = internalRef.current.currentTime;
                const readyState = internalRef.current.readyState;
                const isBuffering = readyState < 3;

                if (Math.abs(currentTime - lastTimeRef.current) < 0.1 && !isBuffering) {
                    stuckCounterRef.current++;
                    console.warn(`Video stuck counter: ${stuckCounterRef.current}`);
                } else {
                    if (Math.abs(currentTime - lastTimeRef.current) >= 0.1) {
                        stuckCounterRef.current = 0;
                    }
                }
                lastTimeRef.current = currentTime;

                if (stuckCounterRef.current >= APP_CONSTANTS.SYSTEM.VIDEO_STUCK_THRESHOLD) {
                    console.error("Video stuck! Forcing remount...");
                    setVideoKey(p => p + 1);
                    stuckCounterRef.current = 0;
                }
            } else {
                stuckCounterRef.current = 0;
            }
        }, APP_CONSTANTS.SYSTEM.VIDEO_CHECK_INTERVAL);

        return () => clearInterval(interval);
    }, [animStage, videos.length]);


    if (!currentVideoSrc) return fallbackContent;

    return (
        <video
            key={`${isAnimating ? 'scan-video' : 'playlist-player'}-${videoKey}`}
            ref={internalRef}
            src={currentVideoSrc}
            style={{ width: '100%', height: '100%', objectFit: 'contain' }}
            autoPlay={!isAnimating}
            muted
            onError={(e) => {
                console.error("Video Error:", e);
                if (!isAnimating) onVideoEnd();
            }}
            loop={!isAnimating && videos.length === 1}
            onEnded={isAnimating ? null : onVideoEnd}
        />
    );
});

export default VideoPlayer;
