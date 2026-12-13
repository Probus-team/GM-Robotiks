// Pre-filled WhatsApp quote links. Relative .ts import so node:test loads directly.
import { midSentence } from './text.ts';

interface QuotedRobot { name: string; role: string; }

export const whatsappUrl = (number: string, text: string) => `https://wa.me/${number}?text=${encodeURIComponent(text)}`;

export const robotQuoteMessage = (robot: QuotedRobot, pageUrl: string) =>
  `Hola, GM Robotiks. Me interesa cotizar el ${robot.name} (${midSentence(robot.role)}).\n¿Podemos agendar una demo en mi operación?\nLo vi en ${pageUrl}`;

export const robotQuoteUrl = (number: string, robot: QuotedRobot, pageUrl: string) =>
  whatsappUrl(number, robotQuoteMessage(robot, pageUrl));
