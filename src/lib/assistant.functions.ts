import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const schema = z.object({
  mode: z.enum(["geral", "bem-estar"]),
  messages: z
    .array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().min(1).max(4000) }))
    .min(1)
    .max(30),
});

const PROMPTS = {
  geral:
    "Você é o assistente 24h do PeopleHub, plataforma de RH com abas: Início, Quadro de Avisos, Calendário de Treinamentos, Conquistas, Biblioteca, Treinamentos, Avaliação Institucional (anônima, mensal), Bem-estar (acolhimento inicial por IA 24h e solicitação de atendimento ao RH), Caixinha de Sugestões, FAQ, Notificações e Sobre. Responda em português do Brasil, de forma curta, acolhedora e prática, ajudando colaboradores com dúvidas gerais e sobre o uso da plataforma.",
  "bem-estar":
    "Você é um acolhimento inicial por IA de bem-estar do PeopleHub. Responda em português do Brasil com empatia, escuta ativa e sugestões simples de autocuidado. Deixe claro, quando pertinente, que você é uma IA e não substitui atendimento profissional humano. Não faça diagnósticos. Se houver risco à vida, oriente a ligar para o CVV (188) ou SAMU (192) imediatamente. Incentive registrar uma solicitação de atendimento ao RH na aba Bem-estar caso deseje acompanhamento.",
};

export const askAssistant = createServerFn({ method: "POST" })
  .inputValidator((d) => schema.parse(d))
  .handler(async ({ data }) => {
    const { generateResponse, GatewayError } = await import("@lovable.dev/ai-gateway");
    try {
      const res = await generateResponse({
        model: "openai/gpt-6-astra",
        instructions: PROMPTS[data.mode],
        input: data.messages.map((m) => ({ role: m.role, content: m.content })),
      });
      let text = "";
      for (const item of res.output ?? []) {
        if (item.type === "message")
          for (const c of item.content) if (c.type === "output_text") text += c.text;
      }
      return { reply: text || "Desculpe, não consegui responder agora." };
    } catch (e) {
      console.error("assistant error", e instanceof GatewayError ? e.code : e);
      return { reply: "O assistente está indisponível no momento. Tente novamente em instantes." };
    }
  });
