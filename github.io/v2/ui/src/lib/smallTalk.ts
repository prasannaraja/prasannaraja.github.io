/**
 * Greetings, thanks and goodbyes ("hi", "thanks!", "bonjour", "tschüss") in English, German and French.
 * The chat answers these itself, warmly, instead of sending them to the twin, which only answers
 * questions about Prasanna's career. Anything longer or with a real question goes to the twin as before.
 */
export type SmallTalk = 'greeting' | 'thanks' | 'bye';

const GREETING =
    /^(hi+|hey+|hello+|hallo|hiya|yo|howdy|greetings|good (morning|afternoon|evening|day)|guten (morgen|tag|abend)|moin|servus|gr[uü]ß (gott|dich)|bonjour|bonsoir|salut|coucou|hi there|hello there|hey there)( (there|prasanna|twin|digital twin))?$/;
const THANKS =
    /^(thanks?|thank you( (so|very) much)?|thx|ty|cheers|danke( schön| sehr)?|vielen dank|merci( beaucoup)?)( (prasanna|twin))?$/;
const BYE = /^(bye+|goodbye|good bye|see you|see ya|ciao|tsch[uü]ss|auf wiedersehen|au revoir|à bientôt|a bientot)$/;

export function smallTalk(text: string): SmallTalk | null {
    const t = text
        .toLowerCase()
        .replace(/[\p{Extended_Pictographic}\u{FE0F}]/gu, ' ')
        .replace(/[!?.,;:~'"()\-]+/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
    if (!t || t.split(' ').length > 5) return null;
    if (GREETING.test(t)) return 'greeting';
    if (THANKS.test(t)) return 'thanks';
    if (BYE.test(t)) return 'bye';
    return null;
}
