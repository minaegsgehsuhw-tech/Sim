
const userAgents = [
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36",
    "Mozilla/5.0 (Windows NT 6.1; WOW64; rv:40.0) Gecko/20100101 Firefox/40.0",
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_3) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/79.0.3945.88 Safari/537.36",
    "Mozilla/5.0 (iPhone; CPU iPhone OS 13_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/13.1.1 Mobile/15E148 Safari/604.1",
];

const referers = [
    "https://www.google.com",
    "https://www.bing.com",
    "https://duckduckgo.com/",
    "https://www.facebook.com/",
];

const originUrls = [
    "https://www.example.com",
    "https://www.someotherdomain.com",
    "https://www.anotherone.org",
];

const getRandomItem = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

const randomString = (length: number = 6): string => {
    const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = '';
    for (let i = 0; i < length; i++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
};

export const sendSmsRequest = async (formattedNumber: string): Promise<{ success: boolean; message: string }> => {
    const url = "https://api.twistmena.com/music/Dlogin/sendCode";

    const payload = {
        dial: formattedNumber,
        randomValue: randomString(),
    };

    const headers = {
        "User-Agent": getRandomItem(userAgents),
        "Accept": "application/json",
        "Content-Type": "application/json",
        "Referer": getRandomItem(referers),
        "Origin": getRandomItem(originUrls),
    };

    try {
        // NOTE: This request will likely be blocked by the browser's CORS policy
        // because the target server `api.twistmena.com` probably doesn't allow
        // requests from other origins. This is a browser security feature.
        // The original Python script works because it doesn't enforce CORS.
        const response = await fetch(url, {
            method: 'POST',
            headers: headers,
            body: JSON.stringify(payload),
        });

        if (response.ok) { // status 200-299
            return { success: true, message: 'تم إرسال الرسالة بنجاح!' };
        } else {
            return { success: false, message: `فشلت الرسالة. كود الاستجابة: ${response.status}` };
        }
    } catch (e) {
        // This block will catch network errors, including CORS errors.
        const errorMessage = e instanceof Error ? e.message : String(e);
        console.error("API Request Error:", errorMessage);
        if (errorMessage.includes('Failed to fetch')) {
             return { success: false, message: 'فشل الإرسال بسبب قيود المتصفح (CORS).' };
        }
        return { success: false, message: `خطأ أثناء الإرسال: ${errorMessage}` };
    }
};
