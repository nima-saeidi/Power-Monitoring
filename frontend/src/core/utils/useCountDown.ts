import { useEffect, useState } from "react";

export const useCountdown = (minute: number, enabled: boolean) => {
    const [timeLeft, setTimeLeft] = useState(0);

    useEffect(() => {
        if (!enabled) return;

        setTimeLeft(minute * 60);
    }, [minute, enabled]);

    useEffect(() => {
        if (!enabled || timeLeft <= 0) return;

        const timer = setInterval(() => {
            setTimeLeft(prev => prev - 1);
        }, 1000);

        return () => clearInterval(timer);
    }, [enabled, timeLeft]);

    const restart = (minute: number) => {
        setTimeLeft(minute * 60);
    };

    return {
        minutesLeft: Math.floor(timeLeft / 60),
        secondsLeft: timeLeft % 60,
        isFinished: timeLeft <= 0,
        restart
    };
};