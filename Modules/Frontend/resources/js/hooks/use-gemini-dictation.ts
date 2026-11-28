import { useCallback, useEffect, useRef, useState } from 'react';
import { getCsrfToken } from '@modules/Frontend/lib/grievance/api';

const MAX_AUDIO_BYTES = 10 * 1024 * 1024;
const MAX_RECORDING_MS = 90_000;

export function useGeminiDictation(
    language: string,
    onTranscript: (transcript: string) => void,
) {
    const [recording, setRecording] = useState(false);
    const [transcribing, setTranscribing] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const recorderRef = useRef<MediaRecorder | null>(null);
    const streamRef = useRef<MediaStream | null>(null);
    const chunksRef = useRef<Blob[]>([]);
    const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const callbackRef = useRef(onTranscript);

    useEffect(() => {
        callbackRef.current = onTranscript;
    }, [onTranscript]);

    useEffect(
        () => () => {
            if (timeoutRef.current) {
                clearTimeout(timeoutRef.current);
            }

            if (recorderRef.current?.state === 'recording') {
                recorderRef.current.onstop = null;
                recorderRef.current.stop();
            }

            streamRef.current?.getTracks().forEach((track) => track.stop());
        },
        [],
    );

    const stop = useCallback(() => {
        if (recorderRef.current?.state === 'recording') {
            recorderRef.current.stop();
        }
    }, []);

    const start = useCallback(async () => {
        setError(null);

        if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
            setError('Microphone recording is not supported in this browser.');

            return;
        }

        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            streamRef.current = stream;
            chunksRef.current = [];
            const mimeType = [
                'audio/webm;codecs=opus',
                'audio/ogg;codecs=opus',
                'audio/mp4',
            ].find((type) => MediaRecorder.isTypeSupported(type));
            const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
            recorderRef.current = recorder;
            recorder.ondataavailable = (event) => {
                if (event.data.size) {
                    chunksRef.current.push(event.data);
                }
            };
            recorder.onerror = () => {
                setError('Recording failed. Check microphone permission and try again.');
                stop();
            };
            recorder.onstop = async () => {
                stream.getTracks().forEach((track) => track.stop());
                streamRef.current = null;
                setRecording(false);

                if (timeoutRef.current) {
                    clearTimeout(timeoutRef.current);
                    timeoutRef.current = null;
                }

                const blob = new Blob(chunksRef.current, {
                    type: recorder.mimeType || 'audio/webm',
                });

                if (!blob.size || blob.size > MAX_AUDIO_BYTES) {
                    setError(
                        blob.size
                            ? 'The recording is too large. Please record a shorter description.'
                            : 'No audio was captured. Please try again.',
                    );

                    return;
                }

                const extension = blob.type.includes('mp4')
                    ? 'm4a'
                    : blob.type.includes('ogg')
                      ? 'ogg'
                      : 'webm';
                const body = new FormData();
                body.append('audio', new File([blob], `dictation.${extension}`, { type: blob.type }));
                body.append('language', language);

                setTranscribing(true);

                try {
                    const response = await fetch('/grievances/transcribe-dictation', {
                        method: 'POST',
                        headers: {
                            Accept: 'application/json',
                            'X-XSRF-TOKEN': getCsrfToken(),
                        },
                        body,
                    });
                    const result = (await response.json()) as {
                        transcript?: string;
                        message?: string;
                    };

                    if (!response.ok || !result.transcript) {
                        throw new Error(result.message ?? 'Transcription failed. Please try again.');
                    }

                    callbackRef.current(result.transcript);
                } catch (transcriptionError) {
                    setError(
                        transcriptionError instanceof Error
                            ? transcriptionError.message
                            : 'Transcription failed. Please try again.',
                    );
                } finally {
                    setTranscribing(false);
                }
            };
            recorder.start(500);
            setRecording(true);
            timeoutRef.current = setTimeout(stop, MAX_RECORDING_MS);
        } catch {
            streamRef.current?.getTracks().forEach((track) => track.stop());
            streamRef.current = null;
            setError('Microphone access failed. Allow microphone access and try again.');
        }
    }, [language, stop]);

    return { recording, transcribing, error, start, stop };
}
