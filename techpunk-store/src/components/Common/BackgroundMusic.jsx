import React, { useEffect, useMemo, useRef, useState } from 'react';

const musicFiles = import.meta.glob('../../assets/music/*.{mp3,wav,ogg}', {
    eager: true,
    query: '?url',
    import: 'default',
});

const tracks = Object.entries(musicFiles)
    .map(([path, url]) => ({
        url,
        name: path
            .split('/')
            .pop()
            ?.replace(/\.(mp3|wav|ogg)$/i, '')
            .replace(/[-_]+/g, ' ') || 'TechPunk music',
    }))
    .sort((a, b) => a.name.localeCompare(b.name));

const pickRandomTrack = () => {
    if (tracks.length === 0) return null;
    return tracks[Math.floor(Math.random() * tracks.length)];
};

const BackgroundMusic = () => {
    const audioRef = useRef(null);
    const userMutedRef = useRef(false);
    const selectedTrack = useMemo(() => pickRandomTrack(), []);
    const [isPlaying, setIsPlaying] = useState(false);
    const [needsUserAction, setNeedsUserAction] = useState(false);

    useEffect(() => {
        const audio = audioRef.current;
        if (!selectedTrack || !audio) return;

        audio.volume = 0.28;
        setNeedsUserAction(true);

        const startMusic = async () => {
            if (!audioRef.current || userMutedRef.current || !audioRef.current.paused) return;

            try {
                await audioRef.current.play();
                setIsPlaying(true);
                setNeedsUserAction(false);
            } catch {
                setIsPlaying(false);
                setNeedsUserAction(true);
            }
        };

        const startAfterFirstInteraction = (event) => {
            if (event?.target?.closest?.('[data-music-toggle]')) return;

            startMusic();
            window.removeEventListener('pointerdown', startAfterFirstInteraction);
            window.removeEventListener('keydown', startAfterFirstInteraction);
            window.removeEventListener('touchstart', startAfterFirstInteraction);
            window.removeEventListener('scroll', startAfterFirstInteraction);
        };

        window.addEventListener('pointerdown', startAfterFirstInteraction, { passive: true });
        window.addEventListener('keydown', startAfterFirstInteraction);
        window.addEventListener('touchstart', startAfterFirstInteraction, { passive: true });
        window.addEventListener('scroll', startAfterFirstInteraction, { passive: true });

        return () => {
            window.removeEventListener('pointerdown', startAfterFirstInteraction);
            window.removeEventListener('keydown', startAfterFirstInteraction);
            window.removeEventListener('touchstart', startAfterFirstInteraction);
            window.removeEventListener('scroll', startAfterFirstInteraction);
        };
    }, [selectedTrack]);

    if (!selectedTrack) return null;

    const toggleMusic = async () => {
        const audio = audioRef.current;
        if (!audio) return;

        if (audio.paused) {
            try {
                userMutedRef.current = false;
                await audio.play();
                setIsPlaying(true);
                setNeedsUserAction(false);
            } catch {
                setNeedsUserAction(true);
            }
        } else {
            userMutedRef.current = true;
            audio.pause();
            setIsPlaying(false);
        }
    };

    return (
        <>
            <audio
                ref={audioRef}
                src={selectedTrack.url}
                loop
                preload="auto"
                onPlay={() => setIsPlaying(true)}
                onPause={() => setIsPlaying(false)}
            />

            <button
                type="button"
                data-music-toggle
                onClick={toggleMusic}
                title={isPlaying ? `Tat nhac: ${selectedTrack.name}` : `Bat nhac: ${selectedTrack.name}`}
                className={`fixed bottom-8 left-8 z-50 flex h-12 w-12 items-center justify-center rounded-full border border-white/20 shadow-xl shadow-purple-900/20 transition hover:scale-105 ${
                    isPlaying
                        ? 'bg-purple-600 text-white'
                        : needsUserAction
                            ? 'bg-white text-purple-600 ring-4 ring-purple-100'
                            : 'bg-gray-900 text-white'
                }`}
            >
                {isPlaying ? (
                    <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M9 4h3v16H9V4Zm4 0h3v16h-3V4Z" />
                    </svg>
                ) : (
                    <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M8 5v14l11-7L8 5Z" />
                    </svg>
                )}
                <span className="sr-only">{isPlaying ? 'Tat nhac nen' : 'Bat nhac nen'}</span>
            </button>
        </>
    );
};

export default BackgroundMusic;
